import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RegisterOwnerDto } from '../src/modules/auth/dto/register-owner.dto';

describe('RegisterOwnerDto', () => {
  it('rejects names that are blank after trimming', async () => {
    const input = plainToInstance(RegisterOwnerDto, {
      name: '   ',
      email: 'owner@example.com',
      password: 'Owner password 123!',
    });

    await expect(validate(input)).resolves.toEqual(
      expect.arrayContaining([expect.objectContaining({ property: 'name' })]),
    );
  });
});
