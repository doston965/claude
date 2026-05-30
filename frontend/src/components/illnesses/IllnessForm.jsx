import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '../ui/Input';
import Button from '../ui/Button';

/**
 * Create/edit form for an illness (diagnosis).
 *
 * `patients` populates the patient dropdown. When `lockPatient` is true the
 * patient is fixed (used from the patient profile "Add Diagnosis" flow) and the
 * dropdown is hidden.
 */
const illnessSchema = z.object({
  icd_code: z.string().min(2, 'Min 2 characters').max(10, 'Max 10 characters'),
  description: z.string().min(2, 'Required'),
  severity: z.enum(['mild', 'moderate', 'severe'], { message: 'Select a severity' }),
  diagnosis_date: z
    .string()
    .min(1, 'Diagnosis date is required')
    .refine((v) => !Number.isNaN(Date.parse(v)) && new Date(v) <= new Date(), {
      message: 'Must be a valid date in the past',
    }),
  patient_id: z.coerce.number({ message: 'Select a patient' }).int().positive('Select a patient'),
});

export default function IllnessForm({
  defaultValues,
  patients = [],
  lockPatient = false,
  onSubmit,
  onCancel,
  isLoading,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(illnessSchema),
    defaultValues: {
      icd_code: '',
      description: '',
      severity: '',
      diagnosis_date: '',
      patient_id: '',
      ...defaultValues,
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {!lockPatient && (
        <Input
          as="select"
          label="Patient"
          error={errors.patient_id?.message}
          {...register('patient_id')}
        >
          <option value="">Select a patient…</option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.first_name} {p.last_name}
            </option>
          ))}
        </Input>
      )}
      {lockPatient && <input type="hidden" {...register('patient_id')} />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="ICD Code"
          placeholder="e.g. I10"
          error={errors.icd_code?.message}
          {...register('icd_code')}
        />
        <Input
          as="select"
          label="Severity"
          error={errors.severity?.message}
          {...register('severity')}
        >
          <option value="">Select…</option>
          <option value="mild">Mild</option>
          <option value="moderate">Moderate</option>
          <option value="severe">Severe</option>
        </Input>
      </div>

      <p className="-mt-2 text-xs text-slate-400">
        ICD code follows the ICD-10 standard (2–10 characters), e.g. <code>E11.9</code>.
      </p>

      <Input
        label="Diagnosis Date"
        type="date"
        error={errors.diagnosis_date?.message}
        {...register('diagnosis_date')}
      />

      <Input
        as="textarea"
        rows={3}
        label="Description"
        error={errors.description?.message}
        {...register('description')}
      />

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={isLoading}>
            Cancel
          </Button>
        )}
        <Button type="submit" isLoading={isLoading}>
          Save Diagnosis
        </Button>
      </div>
    </form>
  );
}
