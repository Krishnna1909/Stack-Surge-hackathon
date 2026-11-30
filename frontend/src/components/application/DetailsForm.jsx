import { INDIAN_STATES, OCCUPATIONS } from '../../constants/india'
import Field from '../ui/Field'
import Button from '../ui/Button'

const today = new Date().toISOString().slice(0, 10)

export default function DetailsForm({ details, errors, onChange, onContinue }) {
  const handleChange = (e) => onChange(e.target.name, e.target.value)

  const handleSubmit = (e) => {
    e.preventDefault()
    onContinue()
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 className="text-lg font-semibold text-ink-900">Your details</h2>
      <p className="mt-1 text-sm text-slate-600">
        Enter these exactly as they appear on your PAN and Aadhaar cards, so our checks can match them.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Field
            label="Full name"
            id="fullName"
            name="fullName"
            autoComplete="name"
            hint="As printed on your PAN card"
            value={details.fullName}
            onChange={handleChange}
            error={errors.fullName}
          />
        </div>
        <Field
          label="Date of birth"
          id="dateOfBirth"
          name="dateOfBirth"
          type="date"
          max={today}
          value={details.dateOfBirth}
          onChange={handleChange}
          error={errors.dateOfBirth}
        />
        <Field
          as="select"
          label="Occupation"
          id="occupation"
          name="occupation"
          value={details.occupation}
          onChange={handleChange}
          error={errors.occupation}
        >
          <option value="">Choose one</option>
          {OCCUPATIONS.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </Field>
        <div className="sm:col-span-2">
          <Field
            label="Address"
            id="addressLine"
            name="addressLine"
            autoComplete="street-address"
            hint="House number, street and area"
            value={details.addressLine}
            onChange={handleChange}
            error={errors.addressLine}
          />
        </div>
        <Field
          label="City"
          id="city"
          name="city"
          autoComplete="address-level2"
          value={details.city}
          onChange={handleChange}
          error={errors.city}
        />
        <Field as="select" label="State" id="state" name="state" value={details.state} onChange={handleChange} error={errors.state}>
          <option value="">Choose a state</option>
          {INDIAN_STATES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </Field>
        <Field
          label="PIN code"
          id="pincode"
          name="pincode"
          inputMode="numeric"
          maxLength={6}
          autoComplete="postal-code"
          value={details.pincode}
          onChange={handleChange}
          error={errors.pincode}
        />
      </div>

      <div className="mt-8 flex justify-end">
        <Button type="submit">Continue to documents</Button>
      </div>
    </form>
  )
}
