import { useParams } from 'react-router-dom'

export function useBrandCode(): string {
  const { brandCode } = useParams<{ brandCode: string }>()
  return brandCode ?? ''
}
