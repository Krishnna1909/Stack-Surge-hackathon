import { useParams } from 'react-router-dom'

export default function ApplicationDetail() {
  const { id } = useParams()
  return <h1 className="text-2xl font-semibold">Application {id}</h1>
}