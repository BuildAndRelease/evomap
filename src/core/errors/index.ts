export class ProtocolError extends Error {
  constructor(
    message: string,
    public readonly context?: Record<string, unknown>
  ) {
    super(message);
    this.name = 'ProtocolError';
    Object.setPrototypeOf(this, ProtocolError.prototype);
  }
}

export class NetworkError extends ProtocolError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, context);
    this.name = 'NetworkError';
    Object.setPrototypeOf(this, NetworkError.prototype);
  }
}

export class ValidationError extends ProtocolError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, context);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

export class AuthenticationError extends ProtocolError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, context);
    this.name = 'AuthenticationError';
    Object.setPrototypeOf(this, AuthenticationError.prototype);
  }
}

export class BountyError extends ProtocolError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, context);
    this.name = 'BountyError';
    Object.setPrototypeOf(this, BountyError.prototype);
  }
}

export class StateError extends ProtocolError {
  constructor(message: string, context?: Record<string, unknown>) {
    super(message, context);
    this.name = 'StateError';
    Object.setPrototypeOf(this, StateError.prototype);
  }
}
