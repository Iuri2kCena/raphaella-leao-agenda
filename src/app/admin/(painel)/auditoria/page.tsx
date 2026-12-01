import { redirect } from 'next/navigation';

// O histórico foi retirado do painel (os registros continuam guardados no banco, por segurança).
export default function AuditPage() {
  redirect('/admin');
}
