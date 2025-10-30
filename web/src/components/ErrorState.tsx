export default function ErrorState({ message }: { message?: string }) {
  return (
    <div className="py-10 text-center text-red-600">{message || 'Something went wrong.'}</div>
  );
}
