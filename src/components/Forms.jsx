import { useState } from "react";
import { Field, TextInput, Button, inputCls } from "./UI";

export function CompanyForm({ initial, onSubmit, onClose }) {
  const [name, setName] = useState(initial?.name || "");
  const [location, setLocation] = useState(initial?.location || "");
  const [type, setType] = useState(initial?.type || "");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!name.trim()) return setError("Company name is required.");
    onSubmit({ name: name.trim(), location: location.trim(), type: type.trim() });
    onClose();
  };

  return (
    <div>
      <Field label="Company Name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Shree Balaji Dairy" /></Field>
      <Field label="Location"><TextInput value={location} onChange={(e) => setLocation(e.target.value)} placeholder="e.g. Akluj, Maharashtra" /></Field>
      <Field label="Business Type"><TextInput value={type} onChange={(e) => setType(e.target.value)} placeholder="e.g. Dairy & Distribution" /></Field>
      {error && <p className="text-xs text-rose-600 -mt-2 mb-4">{error}</p>}
      <div className="flex justify-end gap-2 mt-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit}>{initial ? "Save Changes" : "Add Company"}</Button>
      </div>
    </div>
  );
}

export function EmployeeForm({ initial, companies, defaultCompanyId, onSubmit, onClose }) {
  const [name, setName] = useState(initial?.name || "");
  const [companyId, setCompanyId] = useState(initial?.companyId || defaultCompanyId || companies[0]?.id || "");
  const [wage, setWage] = useState(initial?.dailyWage ?? "");
  const [ot, setOt] = useState(initial?.otRate ?? "");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!name.trim() || !companyId) return setError("Employee name and company are required.");
    onSubmit({ name: name.trim(), companyId, dailyWage: Number(wage) || 0, otRate: Number(ot) || 0 });
    onClose();
  };

  return (
    <div>
      <Field label="Employee Name"><TextInput value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Suresh Jadhav" /></Field>
      <Field label="Company">
        <select value={companyId} onChange={(e) => setCompanyId(e.target.value)} className={inputCls}>
          {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Daily Wage Rate (₹)"><TextInput type="number" min="0" value={wage} onChange={(e) => setWage(e.target.value)} placeholder="500" /></Field>
        <Field label="OT Rate / hr (₹)"><TextInput type="number" min="0" value={ot} onChange={(e) => setOt(e.target.value)} placeholder="60" /></Field>
      </div>
      <p className="text-xs text-slate-400 -mt-2 mb-2">Duplicate employee names across or within companies are allowed.</p>
      {error && <p className="text-xs text-rose-600 mb-4">{error}</p>}
      <div className="flex justify-end gap-2 mt-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit}>{initial ? "Save Changes" : "Add Employee"}</Button>
      </div>
    </div>
  );
}

export function MonthlyRecordForm({ initial, onSubmit, onClose }) {
  const [presentDays, setPresentDays] = useState(initial?.presentDays ?? "");
  const [otHours, setOtHours] = useState(initial?.otHours ?? "");
  const handleSubmit = () => {
    onSubmit({ presentDays: Number(presentDays) || 0, otHours: Number(otHours) || 0 });
    onClose();
  };
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Present Days"><TextInput type="number" min="0" max="31" value={presentDays} onChange={(e) => setPresentDays(e.target.value)} /></Field>
        <Field label="Overtime Hours"><TextInput type="number" min="0" value={otHours} onChange={(e) => setOtHours(e.target.value)} /></Field>
      </div>
      <div className="flex justify-end gap-2 mt-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit}>Save Record</Button>
      </div>
    </div>
  );
}

export function AdvanceForm({ defaultDate, onSubmit, onClose }) {
  const [date, setDate] = useState(defaultDate);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const handleSubmit = () => {
    if (!amount || Number(amount) <= 0) return setError("Enter a valid amount.");
    onSubmit({ date, amount: Number(amount), note: note.trim() || "Advance payment" });
    onClose();
  };
  return (
    <div>
      <Field label="Date"><TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      <Field label="Amount (₹)"><TextInput type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="500" /></Field>
      <Field label="Note"><TextInput value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Medical expense" /></Field>
      {error && <p className="text-xs text-rose-600 -mt-2 mb-4">{error}</p>}
      <div className="flex justify-end gap-2 mt-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit}>Add Advance</Button>
      </div>
    </div>
  );
}

export function PaymentForm({ defaultDate, onSubmit, onClose }) {
  const [date, setDate] = useState(defaultDate);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const handleSubmit = () => {
    if (!amount || Number(amount) <= 0) return setError("Enter a valid amount.");
    onSubmit({ date, amount: Number(amount), note: note.trim() || "Salary payment" });
    onClose();
  };
  return (
    <div>
      <Field label="Date"><TextInput type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
      <Field label="Amount (₹)"><TextInput type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="3000" /></Field>
      <Field label="Note"><TextInput value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Weekly payment" /></Field>
      {error && <p className="text-xs text-rose-600 -mt-2 mb-4">{error}</p>}
      <div className="flex justify-end gap-2 mt-2">
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button onClick={handleSubmit}>Add Payment</Button>
      </div>
    </div>
  );
}
