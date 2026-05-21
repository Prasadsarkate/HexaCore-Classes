import ProgramPageClient from "./ProgramPageClient";
import { getSubjects } from '@/services/api';

export async function generateStaticParams() {
  const slugify = (text: string) => {
    return text
      .toLowerCase()
      .replace(/[^\w ]+/g, '')
      .replace(/ +/g, '-');
  };

  try {
    const subjects = await getSubjects();
    if (!subjects) return [{ slug: 'slug' }];

    const params: { slug: string }[] = [];
    subjects.filter((s: any) => s.show_as_course === true).forEach(s => {
      if (s.name) {
        params.push({ slug: `${slugify(s.name)}-${s.id}` });
      }
    });

    return [{ slug: 'slug' }, ...params];
  } catch (error) {
    // Silent in build to keep logs clean
    return [{ slug: 'slug' }];
  }
}

export async function generateMetadata({ params }: { params: { slug: string } }) {
  if (!params || !params.slug) return { title: 'Course Program | HexaCore Classes' };
  
  const parts = params.slug.split('-');
  const id = parts[parts.length - 1];
  
  try {
    const subjects = await getSubjects();
    const subject = subjects?.find((s: any) => String(s.id) === id);
    
    if (subject) {
      return {
        title: `${subject.name} | HexaCore Classes`,
        description: subject.description || `Master ${subject.name} with premium video lectures, notes, and curriculum datasets.`,
        openGraph: {
          title: `${subject.name} | HexaCore Classes`,
          description: subject.description,
          images: subject.image_url ? [subject.image_url] : [],
        }
      };
    }
  } catch (error) {
    // Fallback
  }

  return {
    title: 'Course Program | HexaCore Classes',
  };
}

export default function ProgramPage() {
  return <ProgramPageClient />;
}
