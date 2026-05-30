import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '../ui/Input';
import Button from '../ui/Button';

/**
 * Create/edit form for a patient. The doctor dropdown is populated from the
 * `doctors` prop (passed down from the page, which loads them via useDoctors).
 */
const patientSchema = z.object({
  first_name: z.string().min(2, 'Min 2 characters'),
  last_name: z.string().min(2, 'Min 2 characters'),
  date_of_birth: z
    .string()
    .min(1, 'Date of birth is required')
    .refine((v) => !Number.isNaN(Date.parse(v)) && new Date(v) <= new Date(), {
      message: 'Must be a valid date in the past',
    }),
  gender: z.enum(['male', 'female', 'other'], { message: 'Select a gender' }),
  address: z.string().optional(),
  phone: z.string().optional(),
  doctor_id: z.coerce.number({ message: 'Select a doctor' }).int().positive('Select a doctor'),
});

export default function PatientForm({ defaultValues, doctors = [], onSubmit, onCancel, isLoading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      date_of_birth: '',
      gender: '',
      address: '',
      phone: '',
      doctor_id: '',
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input label="First Name" error={errors.first_name?.message} {...register('first_name')} />
        <Input label="Last Name" error={errors.last_name?.message} {...register('last_name')} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Date of Birth"
          type="date"
          error={errors.date_of_birth?.message}
          {...register('date_of_birth')}
        />
        <Input as="select" label="Gender" error={errors.gender?.message} {...register('gender')}>
          <option value="">Select…</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </Input>
      </div>

      <Input
        as="select"
        label="Assigned Doctor"
        error={errors.doctor_id?.message}
        {...register('doctor_id')}
      >
        <option value="">Select a doctor…</option>
        {doctors.map((d) => (
          <option key={d.id} value={d.id}>
            {d.first_name} {d.last_name} — {d.specialization}
          </option>
        ))}
      </Input>

      <Input label="Phone" error={errors.phone?.message} {...register('phone')} />
      <Input as="textarea" rows={2} label="Address" error={errors.address?.message} {...register('address')} />

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isLoading}>
          Save Patient
        </Button>
      </div>
    </form>
  );
}
