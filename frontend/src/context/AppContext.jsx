import { createContext, useContext, useEffect, useState } from 'react'
import api from '../services/api'

const AppContext = createContext(null)
export function AppProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('ems_user')) } catch { return null } })
  const [loading, setLoading] = useState(false)
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [leaves, setLeaves] = useState([])
  const [attendance, setAttendance] = useState([])
  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password })
    localStorage.setItem('ems_token', data.token); localStorage.setItem('ems_user', JSON.stringify(data.user)); setUser(data.user)
    await refresh()
    return data.user
  }
  const logout = () => { localStorage.removeItem('ems_token'); localStorage.removeItem('ems_user'); setUser(null) }
  const refresh = async () => {
    if (!localStorage.getItem('ems_token')) return
    setLoading(true)
    try {
      const [me, emp, dept, leave, att] = await Promise.all([
        api.get('/auth/me'), api.get('/employees'), api.get('/departments'), api.get('/leaves'), api.get('/attendance'),
      ])
      setUser(me.data); localStorage.setItem('ems_user', JSON.stringify(me.data))
      setEmployees(emp.data); setDepartments(dept.data); setLeaves(leave.data); setAttendance(att.data)
    } catch (error) { if (error.response?.status === 401) logout() }
    finally { setLoading(false) }
  }
  useEffect(() => {
    if (!localStorage.getItem('ems_token')) return
    const timer = setTimeout(() => refresh(), 0)
    return () => clearTimeout(timer)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return <AppContext.Provider value={{ user, setUser, login, logout, loading, refresh, employees, setEmployees, departments, setDepartments, leaves, setLeaves, attendance, setAttendance }}>{children}</AppContext.Provider>
}
// eslint-disable-next-line react-refresh/only-export-components
export const useApp = () => useContext(AppContext)
