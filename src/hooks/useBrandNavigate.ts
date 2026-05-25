import { useNavigate } from 'react-router-dom'
import { useBrandCode } from './useBrandCode'

export function useBrandNavigate() {
  const navigate = useNavigate()
  const brandCode = useBrandCode()
  return (path: string) => navigate(`/${brandCode}${path}`)
}
