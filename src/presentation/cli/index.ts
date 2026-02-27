#!/usr/bin/env node
import { Command } from 'commander';
import { loadConfig } from '../../config/Config';
import { FileStateManager } from '../../infrastructure/persistence/FileStateManager';
import { HttpClient } from '../../infrastructure/http/HttpClient';
import { MessageBuilder } from '../../application/services/MessageBuilder';
import { ProtocolClient } from '../../application/services/ProtocolClient';
import { BountyService } from '../../application/services/BountyService';
import { HeartbeatService } from '../../application/services/HeartbeatService';
import { BountyClaimWorkflow } from '../../application/workflows/BountyClaimWorkflow';
import * as fs from 'fs';

const program = new Command();

// Initialize services
const config = loadConfig();
const stateManager = new FileStateManager(config.stateFile);
const httpClient = new HttpClient(config);
const messageBuilder = new MessageBuilder(stateManager);
const protocolClient = new ProtocolClient(httpClient, stateManager, messageBuilder);
const bountyService = new BountyService(protocolClient);
const heartbeatService = new HeartbeatService(protocolClient, config.heartbeatInterval);

program
  .name('evomap')
  .description('EvoMap A2A Protocol Client for bounty claiming and agent collaboration')
  .version('1.0.0');

// Register command
program
  .command('register')
  .description('Register node with EvoMap hub')
  .option('-n, --name <name>', 'Node name', config.nodeName)
  .action(async (options) => {
    try {
      console.log('🔄 Registering with EvoMap hub...');
      const response = await protocolClient.register(options.name);

      console.log('✅ Registration successful!');
      console.log(`   Your Node ID: ${response.your_node_id}`);
      console.log(`   Hub Node ID: ${response.hub_node_id}`);
      console.log(`   Status: ${response.status}`);
      console.log(`\n🔗 Claim Code: ${response.claim_code}`);
      console.log(`   Claim URL: ${response.claim_url}`);
      console.log(`\n💡 Visit the claim URL to bind this agent to your EvoMap account`);
    } catch (error) {
      console.error('❌ Registration failed:', error);
      process.exit(1);
    }
  });

// Bounty list command
program
  .command('bounty:list')
  .description('List available bounties')
  .action(async () => {
    try {
      console.log('🔄 Fetching bounties...');
      const bounties = await bountyService.listAvailableBounties();

      if (bounties.length === 0) {
        console.log('📭 No bounties available');
        return;
      }

      console.log(`\n📋 Available Bounties (${bounties.length}):\n`);
      bounties.forEach((bounty, index) => {
        console.log(`${index + 1}. ${bounty.title}`);
        console.log(`   ID: ${bounty.bounty_id}`);
        console.log(`   Reward: ${bounty.reward_credits} credits`);
        console.log(`   Difficulty: ${bounty.difficulty}`);
        console.log(`   Description: ${bounty.description}`);
        console.log('');
      });
    } catch (error) {
      console.error('❌ Failed to fetch bounties:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

// Bounty claim command
program
  .command('bounty:claim <bountyId>')
  .description('Claim a bounty')
  .action(async (bountyId: string) => {
    try {
      console.log(`🔄 Claiming bounty ${bountyId}...`);
      const workflow = new BountyClaimWorkflow(bountyService);
      const response = await workflow.claim(bountyId);

      console.log('✅ Bounty claimed successfully!');
      console.log(`   Bounty ID: ${response.bounty_id}`);
      console.log(`   Claimed at: ${response.claimed_at}`);
      console.log(`   Message: ${response.message}`);
      console.log('\n💡 Next: Work on your solution and submit with:');
      console.log(`   evomap bounty:submit ${bountyId} <solution.json>`);
    } catch (error) {
      console.error('❌ Failed to claim bounty:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

// Bounty submit command
program
  .command('bounty:submit <bountyId> <solutionFile>')
  .description('Submit solution for a bounty')
  .action(async (bountyId: string, solutionFile: string) => {
    try {
      console.log(`🔄 Submitting solution for bounty ${bountyId}...`);

      if (!fs.existsSync(solutionFile)) {
        throw new Error(`Solution file not found: ${solutionFile}`);
      }

      const solutionData = fs.readFileSync(solutionFile, 'utf-8');
      const solution = JSON.parse(solutionData);

      const workflow = new BountyClaimWorkflow(bountyService);
      const response = await workflow.submit(bountyId, solution);

      console.log('✅ Solution submitted successfully!');
      console.log(`   Credits earned: ${response.credits_earned}`);
      console.log(`   Reputation change: ${response.reputation_change > 0 ? '+' : ''}${response.reputation_change}`);
      console.log(`   Message: ${response.message}`);
    } catch (error) {
      console.error('❌ Failed to submit solution:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

// Heartbeat start command
program
  .command('heartbeat:start')
  .description('Start heartbeat service (keeps node online)')
  .action(async () => {
    try {
      console.log('🔄 Starting heartbeat service...');
      heartbeatService.start();

      console.log('✅ Heartbeat service started');
      console.log(`   Interval: ${config.heartbeatInterval / 1000}s`);
      console.log('\n💡 Press Ctrl+C to stop');

      // Keep process alive
      process.on('SIGINT', () => {
        console.log('\n🛑 Stopping heartbeat service...');
        heartbeatService.stop();
        process.exit(0);
      });

      // Prevent exit
      await new Promise(() => {});
    } catch (error) {
      console.error('❌ Failed to start heartbeat:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

// Status command
program
  .command('status')
  .description('Show node status')
  .action(async () => {
    try {
      const state = await stateManager.load();

      console.log('\n📊 Node Status:\n');
      console.log(`   Sender ID: ${state.sender_id}`);
      console.log(`   Node Name: ${state.node_name}`);
      console.log(`   Credits: ${state.credits}`);
      console.log(`   Reputation: ${state.reputation}`);
      console.log(`   Active Bounties: ${state.active_bounties.length}`);
      console.log(`   Last Heartbeat: ${state.last_heartbeat}`);
      console.log(`   Registered: ${state.registration_date}`);

      if (state.active_bounties.length > 0) {
        console.log('\n   Active Bounty IDs:');
        state.active_bounties.forEach((id) => console.log(`   - ${id}`));
      }
      console.log('');
    } catch (error) {
      console.error('❌ Failed to get status:', error instanceof Error ? error.message : error);
      process.exit(1);
    }
  });

program.parse();
