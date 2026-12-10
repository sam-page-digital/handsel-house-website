export function Signature({
  pre = "chosen with care,",
  role = "Founder, Handsel House",
}: {
  pre?: string;
  role?: string | null;
}) {
  return (
    <div className="sig">
      <span className="sigmark">
        <span className="sigpre">{pre}</span>
        <span className="signame">Sam Page</span>
        {role ? <span className="sigrole">{role}</span> : null}
      </span>
    </div>
  );
}
