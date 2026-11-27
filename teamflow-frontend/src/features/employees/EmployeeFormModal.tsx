import { useEffect, useState, type FormEvent } from 'react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Modal } from '../../components/ui/Modal';
import type { Employee } from '../../types/employees.types';

interface EmployeeFormModalProps {
  open: boolean;
  employee: Employee | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (values: {
    firstName: string;
    lastName: string;
    email: string;
    password?: string;
  }) => void;
}

export function EmployeeFormModal({
  open,
  employee,
  saving,
  onClose,
  onSubmit,
}: EmployeeFormModalProps) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    setFirstName(employee?.firstName ?? '');
    setLastName(employee?.lastName ?? '');
    setEmail(employee?.email ?? '');
    setPassword('');
  }, [employee, open]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim().toLowerCase(),
      ...(!employee ? { password } : {}),
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={employee ? 'Edit employee' : 'Add employee'}
      description={employee ? 'Update employee profile information.' : 'Create an employee account in your organization.'}
      size="md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit" form="employee-form" loading={saving}>
            {employee ? 'Save changes' : 'Create employee'}
          </Button>
        </>
      }
    >
      <form id="employee-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input label="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required minLength={2} maxLength={50} />
          <Input label="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} required minLength={2} maxLength={50} />
        </div>
        <Input label="Work email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        {!employee && (
          <Input
            label="Temporary password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            maxLength={72}
            helperText="At least 8 characters. Share this securely with the employee."
          />
        )}
      </form>
    </Modal>
  );
}
