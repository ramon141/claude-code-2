export default function Feedback({ error, success }: { error: string; success: string }) {
  return (
    <>
      {error && <p className="text-red-400 text-sm">{error}</p>}
      {success && <p className="text-green-400 text-sm">{success}</p>}
    </>
  )
}
