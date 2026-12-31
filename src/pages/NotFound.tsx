import { Link } from 'react-router-dom';
import { Seo } from '../components/Seo';
import SubjectCover from '../components/subject/SubjectCover';
import { primaryAction, secondaryAction } from '../components/app/actionStyles';

/** 404: a doorway that leads nowhere, and two ways back. */
export default function NotFound() {
  return (
    <div className="baxmal zardozi na-sans relative flex min-h-[calc(100dvh-4.875rem)] items-center justify-center px-4 py-12 [--zardozi-strength:0.3]">
      <Seo title="Sahifa topilmadi" description="Siz qidirgan sahifa mavjud emas." />
      <div className="flex flex-col items-center gap-10 md:flex-row md:gap-16">
        <SubjectCover subject="ona-tili" layout="arch" className="h-72 w-60 shrink-0 !bg-transparent [&>span:first-child]:hidden md:h-96 md:w-80" />
        <div className="max-w-md text-center md:text-left">
          <h1 className="text-5xl font-bold leading-[1.05] sm:text-6xl">Sahifa topilmadi</h1>
          <p className="mt-4 text-lg leading-relaxed text-text-secondary">
            Bu manzilda hech narsa yoʻq yoki sahifa koʻchirilgan.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
            <Link to="/dashboard" className={primaryAction}>Mening kurslarim</Link>
            <Link to="/courses" className={secondaryAction}>Kurslar katalogi</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
