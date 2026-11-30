import bcrypt from 'bcryptjs';
import { pool } from '../db/pool';
import { auditService } from './auditService';

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: string;
  walletAddress?: string;
  badgeNumber?: string;
  department?: string;
}

export class AuthService {
  async authenticate(email: string, password: string, selectedRole?: string): Promise<UserDTO> {
    const query = `
      SELECT 
        u.id, u.name, u.email, u.password_hash, u.wallet_address, u.badge_number, u.department,
        r.name AS role_name
      FROM users u
      JOIN user_roles ur ON u.id = ur.user_id
      JOIN roles r ON ur.role_id = r.id
      WHERE LOWER(u.email) = LOWER($1);
    `;

    const res = await pool.query(query, [email.trim()]);
    if (res.rows.length === 0) {
      throw new Error('Invalid email or password');
    }

    const userRow = res.rows[0];

    const passwordValid = await bcrypt.compare(password, userRow.password_hash);
    if (!passwordValid) {
      await auditService.log({
        actorId: userRow.id,
        action: 'Authentication Failed',
        severity: 'WARN',
        details: `Failed login attempt for user ${userRow.email}`,
      });
      throw new Error('Invalid email or password');
    }

    if (selectedRole && userRow.role_name !== selectedRole) {
      // Check if user has requested role
      const hasRole = res.rows.some((r) => r.role_name === selectedRole);
      if (!hasRole) {
        throw new Error(`User does not possess requested role '${selectedRole}'`);
      }
    }

    const user: UserDTO = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      role: selectedRole || userRow.role_name,
      walletAddress: userRow.wallet_address,
      badgeNumber: userRow.badge_number,
      department: userRow.department,
    };

    await auditService.log({
      actorId: user.id,
      action: 'User Logged In',
      severity: 'INFO',
      details: `User ${user.email} logged in with role ${user.role}`,
    });

    return user;
  }

  async demoLogin(role: string): Promise<UserDTO> {
    const query = `
      SELECT 
        u.id, u.name, u.email, u.wallet_address, u.badge_number, u.department,
        r.name AS role_name
      FROM users u
      JOIN user_roles ur ON u.id = ur.user_id
      JOIN roles r ON ur.role_id = r.id
      WHERE r.name = $1
      LIMIT 1;
    `;

    const res = await pool.query(query, [role]);
    if (res.rows.length === 0) {
      throw new Error(`Demo user for role '${role}' not found in database`);
    }

    const row = res.rows[0];
    const user: UserDTO = {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role_name,
      walletAddress: row.wallet_address,
      badgeNumber: row.badge_number,
      department: row.department,
    };

    await auditService.log({
      actorId: user.id,
      action: 'Demo Login Switched',
      severity: 'INFO',
      details: `Switched active operator context to ${user.name} (${user.role})`,
    });

    return user;
  }
}

export const authService = new AuthService();
