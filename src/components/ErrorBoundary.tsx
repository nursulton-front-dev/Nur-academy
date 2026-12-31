import { Link, useRouteError, isRouteErrorResponse } from 'react-router-dom';
import { primaryAction } from './app/actionStyles';

/**
 * Route-level error element for the data router. Catches render/loader errors
 * (and 404s thrown by React Router) and shows a friendly Uzbek screen instead
 * of React Router's raw developer error page.
 */
export default function ErrorBoundary() {
  const error = useRouteError();
  const is404 = isRouteErrorResponse(error) && error.status === 404;

  // Surface the technical detail only in the console — never to the student.
  if (!is404) console.error('Route error:', error);

  return (
    <div className="baxmal zardozi na-sans relative flex min-h-dvh items-center justify-center px-4 [--zardozi-strength:0.3]">
      <div className="max-w-md space-y-5 text-center">
        <img src="/brand/mark.svg" alt="" className="mx-auto h-20 w-20" />
        <h1 className="text-4xl font-bold">{is404 ? 'Sahifa topilmadi' : 'Nimadir xato ketdi'}</h1>
        <p className="text-base leading-relaxed text-text-secondary">
          {is404
            ? 'Siz qidirgan sahifa mavjud emas yoki koʻchirilgan.'
            : 'Kutilmagan xatolik yuz berdi. Sahifani yangilang yoki bosh sahifaga qayting.'}
        </p>
        <Link to="/" className={primaryAction}>
          Bosh sahifaga qaytish
        </Link>
      </div>
    </div>
  );
}
