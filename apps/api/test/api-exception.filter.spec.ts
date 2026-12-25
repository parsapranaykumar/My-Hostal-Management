import { ArgumentsHost, BadRequestException } from '@nestjs/common';
import { ApiExceptionFilter } from '../src/common/filters/api-exception.filter';

describe('ApiExceptionFilter', () => {
  it('preserves validation messages in the documented details field', () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const host = {
      switchToHttp: () => ({
        getResponse: () => ({ status }),
        getRequest: () => ({ url: '/api/v1/guests' }),
      }),
    } as unknown as ArgumentsHost;
    const details = ['name should not be empty', 'phone must be valid'];

    new ApiExceptionFilter().catch(new BadRequestException(details), host);

    expect(status).toHaveBeenCalledWith(400);
    expect(json).toHaveBeenCalledWith({
      success: false,
      message: 'Invalid request',
      error: { code: 'VALIDATION_ERROR', details },
      path: '/api/v1/guests',
      timestamp: expect.any(String),
    });
  });
});
