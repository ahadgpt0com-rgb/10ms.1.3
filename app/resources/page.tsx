export default function ResourcesPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold mb-2 text-foreground">Study Resources</h1>
        <p className="text-muted-foreground">Find notes, formulas, and past papers.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {['Physics', 'Chemistry', 'Higher Math', 'Biology'].map(subject => (
            <div key={subject} className="p-6 border rounded-xl hover:border-primary/50 transition-colors cursor-pointer group bg-card">
              <h2 className="text-xl font-bold font-display group-hover:text-primary transition-colors">{subject}</h2>
              <p className="text-sm text-muted-foreground mt-2">Access comprehensive {subject.toLowerCase()} notes.</p>
            </div>
        ))}
      </div>
    </div>
  );
}
