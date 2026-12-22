import { pesanError } from '../api'

export default function ErrorBox({ error }) {
  if (!error) return null
  const { pesan, detail } = pesanError(error)
  return (
    <div className="error" role="alert">
      <b>{pesan}</b>
      {detail.length > 0 && (
        <ul>
          {detail.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
