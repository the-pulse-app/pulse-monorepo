import { Button } from '../ui/button';

interface ConfigurationSection {
  id: string;
  label: string;
  description?: string;
}

interface ConfigurationNavigationProps {
  sections: ConfigurationSection[];
}

export function ConfigurationNavigation({
  sections,
}: ConfigurationNavigationProps) {
  const handleNavigate = (id: string) => {
    const section = document.getElementById(id);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav className="flex flex-wrap gap-2 mx-4">
      {sections.map((section) => (
        <Button
          key={section.id}
          variant="outline"
          onClick={() => handleNavigate(section.id)}
          className="rounded-full"
        >
          {section.label}
        </Button>
      ))}
    </nav>
  );
}
