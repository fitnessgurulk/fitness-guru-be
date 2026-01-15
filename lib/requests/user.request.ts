import { Request } from 'express';
import { Gender, Role } from '../common/enum';

export interface UserRequest extends Request {
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    mobileNumber: string;
    city: string;
    gender: Gender;
    role: Role;
    createdAt: Date;
    updatedAt: Date;
  };
}
