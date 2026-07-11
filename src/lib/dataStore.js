import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

/* Maps between the DB's snake_case columns and the app's camelCase objects. */
const toCompany = (r) => ({ id: r.id, name: r.name, location: r.location || "", type: r.type || "" });
const toEmployee = (r) => ({ id: r.id, companyId: r.company_id, name: r.name, dailyWage: Number(r.daily_wage), otRate: Number(r.ot_rate) });
const toRecord = (r) => ({ id: r.id, employeeId: r.employee_id, month: r.month, presentDays: Number(r.present_days), otHours: Number(r.ot_hours) });
const toAdvance = (r) => ({ id: r.id, employeeId: r.employee_id, date: r.date, amount: Number(r.amount), note: r.note || "" });
const toPayment = (r) => ({ id: r.id, employeeId: r.employee_id, date: r.date, amount: Number(r.amount), note: r.note || "" });

/**
 * Loads all payroll data for the logged-in user from Supabase and exposes
 * CRUD helpers that mirror the original localStorage-based app logic,
 * except every read/write now goes to the shared database instead of one browser.
 */
export function useSalaryData(userId, pushToast) {
  const [loading, setLoading] = useState(true);
  const [companies, setCompanies] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [monthlyRecords, setMonthlyRecords] = useState([]);
  const [advances, setAdvances] = useState([]);
  const [payments, setPayments] = useState([]);

  const notifyError = useCallback((err) => {
    console.error(err);
    pushToast?.(err.message || "Something went wrong saving that.", "danger");
  }, [pushToast]);

  const reloadAll = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    const [c, e, m, a, p] = await Promise.all([
      supabase.from("companies").select("*").order("created_at"),
      supabase.from("employees").select("*").order("created_at"),
      supabase.from("monthly_records").select("*"),
      supabase.from("advances").select("*"),
      supabase.from("payments").select("*"),
    ]);
    if (c.error) notifyError(c.error);
    if (e.error) notifyError(e.error);
    if (m.error) notifyError(m.error);
    if (a.error) notifyError(a.error);
    if (p.error) notifyError(p.error);
    setCompanies((c.data || []).map(toCompany));
    setEmployees((e.data || []).map(toEmployee));
    setMonthlyRecords((m.data || []).map(toRecord));
    setAdvances((a.data || []).map(toAdvance));
    setPayments((p.data || []).map(toPayment));
    setLoading(false);
  }, [userId, notifyError]);

  useEffect(() => { reloadAll(); }, [reloadAll]);

  /* ---------------- Companies ---------------- */
  const addCompany = useCallback(async (data) => {
    const { data: row, error } = await supabase.from("companies").insert({ ...data, user_id: userId }).select().single();
    if (error) return notifyError(error);
    setCompanies((c) => [...c, toCompany(row)]);
    pushToast("Company added");
  }, [userId, notifyError, pushToast]);

  const updateCompany = useCallback(async (id, data) => {
    setCompanies((c) => c.map((x) => (x.id === id ? { ...x, ...data } : x)));
    const { error } = await supabase.from("companies").update(data).eq("id", id);
    if (error) { notifyError(error); reloadAll(); return; }
    pushToast("Company updated");
  }, [notifyError, pushToast, reloadAll]);

  const deleteCompany = useCallback(async (id) => {
    const empIds = employees.filter((e) => e.companyId === id).map((e) => e.id);
    setCompanies((c) => c.filter((x) => x.id !== id));
    setEmployees((e) => e.filter((x) => x.companyId !== id));
    setMonthlyRecords((r) => r.filter((x) => !empIds.includes(x.employeeId)));
    setAdvances((a) => a.filter((x) => !empIds.includes(x.employeeId)));
    setPayments((p) => p.filter((x) => !empIds.includes(x.employeeId)));
    // DB cascades: deleting the company row auto-deletes its employees/records/advances/payments (see schema.sql "on delete cascade")
    const { error } = await supabase.from("companies").delete().eq("id", id);
    if (error) { notifyError(error); reloadAll(); return; }
    pushToast("Company deleted", "danger");
  }, [employees, notifyError, pushToast, reloadAll]);

  /* ---------------- Employees ---------------- */
  const addEmployee = useCallback(async (data) => {
    const { data: row, error } = await supabase.from("employees").insert({
      user_id: userId, company_id: data.companyId, name: data.name, daily_wage: data.dailyWage, ot_rate: data.otRate,
    }).select().single();
    if (error) return notifyError(error);
    setEmployees((e) => [...e, toEmployee(row)]);
    pushToast("Employee added");
  }, [userId, notifyError, pushToast]);

  const updateEmployee = useCallback(async (id, data) => {
    setEmployees((e) => e.map((x) => (x.id === id ? { ...x, ...data } : x)));
    const { error } = await supabase.from("employees").update({
      company_id: data.companyId, name: data.name, daily_wage: data.dailyWage, ot_rate: data.otRate,
    }).eq("id", id);
    if (error) { notifyError(error); reloadAll(); return; }
    pushToast("Employee updated");
  }, [notifyError, pushToast, reloadAll]);

  const deleteEmployee = useCallback(async (id) => {
    setEmployees((e) => e.filter((x) => x.id !== id));
    setMonthlyRecords((r) => r.filter((x) => x.employeeId !== id));
    setAdvances((a) => a.filter((x) => x.employeeId !== id));
    setPayments((p) => p.filter((x) => x.employeeId !== id));
    const { error } = await supabase.from("employees").delete().eq("id", id);
    if (error) { notifyError(error); reloadAll(); return; }
    pushToast("Employee deleted", "danger");
  }, [notifyError, pushToast, reloadAll]);

  /* ---------------- Monthly records ---------------- */
  const upsertMonthlyRecord = useCallback(async (employeeId, month, data) => {
    setMonthlyRecords((r) => {
      const exists = r.find((x) => x.employeeId === employeeId && x.month === month);
      if (exists) return r.map((x) => (x.employeeId === employeeId && x.month === month ? { ...x, ...data } : x));
      return [...r, { id: `temp_${Date.now()}`, employeeId, month, ...data }];
    });
    const { error } = await supabase.from("monthly_records").upsert(
      { user_id: userId, employee_id: employeeId, month, present_days: data.presentDays, ot_hours: data.otHours },
      { onConflict: "employee_id,month" }
    );
    if (error) { notifyError(error); reloadAll(); return; }
    pushToast("Monthly record saved");
  }, [userId, notifyError, pushToast, reloadAll]);

  /* ---------------- Advances ---------------- */
  const addAdvance = useCallback(async (employeeId, data) => {
    const { data: row, error } = await supabase.from("advances").insert({
      user_id: userId, employee_id: employeeId, date: data.date, amount: data.amount, note: data.note,
    }).select().single();
    if (error) return notifyError(error);
    setAdvances((a) => [...a, toAdvance(row)]);
    pushToast("Advance recorded");
  }, [userId, notifyError, pushToast]);

  const deleteAdvance = useCallback(async (id) => {
    setAdvances((a) => a.filter((x) => x.id !== id));
    const { error } = await supabase.from("advances").delete().eq("id", id);
    if (error) { notifyError(error); reloadAll(); return; }
    pushToast("Advance removed", "danger");
  }, [notifyError, pushToast, reloadAll]);

  /* ---------------- Payments ---------------- */
  const addPayment = useCallback(async (employeeId, data) => {
    const { data: row, error } = await supabase.from("payments").insert({
      user_id: userId, employee_id: employeeId, date: data.date, amount: data.amount, note: data.note,
    }).select().single();
    if (error) return notifyError(error);
    setPayments((p) => [...p, toPayment(row)]);
    pushToast("Payment recorded");
  }, [userId, notifyError, pushToast]);

  const deletePayment = useCallback(async (id) => {
    setPayments((p) => p.filter((x) => x.id !== id));
    const { error } = await supabase.from("payments").delete().eq("id", id);
    if (error) { notifyError(error); reloadAll(); return; }
    pushToast("Payment removed", "danger");
  }, [notifyError, pushToast, reloadAll]);

  return {
    loading, companies, employees, monthlyRecords, advances, payments,
    addCompany, updateCompany, deleteCompany,
    addEmployee, updateEmployee, deleteEmployee,
    upsertMonthlyRecord, addAdvance, deleteAdvance, addPayment, deletePayment,
    reloadAll,
  };
}
