export default function LoginLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Login page has no sidebar/topbar — override admin layout
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a]">
      {children}
    </div>
  );
}
