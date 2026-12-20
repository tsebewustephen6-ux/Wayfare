import { DayPicker } from 'react-day-picker'
import { format, parseISO, startOfDay } from 'date-fns'
import 'react-day-picker/style.css'

export const dateKey = value => format(value, 'yyyy-MM-dd')
export const dateLabel = value => value ? format(parseISO(value.slice(0, 10)), 'MMM d, yyyy') : '—'

export default function RangeCalendar({ range, onSelect, booked = [] }) {
  const disabled = [{ before: startOfDay(new Date()) }, ...booked.map(({ pickupDate, returnDate }) => ({
    from: parseISO(pickupDate.slice(0, 10)),
    to: parseISO(returnDate.slice(0, 10))
  }))]
  return <DayPicker mode="range" selected={range} onSelect={onSelect} defaultMonth={range?.from}
    min={1} disabled={disabled} excludeDisabled className="numbers mx-auto w-fit text-sm" />
}
