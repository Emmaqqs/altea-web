import Navbar from '@/components/Navbar';
import MapView from '@/components/MapView';
import DashboardStats from '@/components/DashboardStats';
import LocationInfo from '@/components/LocationInfo';

export default function Home() {
  return (
    <div className="bg-slate-50 text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-32 pb-20 bg-gradient-to-br from-indigo-50 via-white to-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl tracking-tight font-extrabold text-slate-900 sm:text-5xl md:text-6xl">
            <span className="block">Tu comunidad,</span>
            <span className="block text-indigo-600">más conectada y segura.</span>
          </h1>
          <p className="mt-3 max-w-md mx-auto text-base text-slate-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
            Red ALTEA une la tecnología de sensores con el poder de los vecinos. Reporta incidentes, recibe alertas tempranas y ayuda a tu comunidad, todo desde WhatsApp.
          </p>
          <div className="mt-10 max-w-sm mx-auto sm:max-w-none sm:flex sm:justify-center gap-4">
            <a href="#mapa" className="w-full flex items-center justify-center px-8 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 md:py-4 md:text-lg md:px-10 shadow-lg shadow-indigo-200 transition-all hover:-translate-y-1">
              Ver Mapa en Vivo
            </a>
            <a href="#" className="mt-3 w-full flex items-center justify-center px-8 py-3 border-2 border-slate-200 text-base font-medium rounded-xl text-slate-700 bg-white hover:border-indigo-100 hover:bg-indigo-50 md:py-4 md:text-lg md:px-10 transition-all sm:mt-0">
              <svg className="w-6 h-6 mr-2 text-[#25D366]" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
              </svg>
              Hablar con el Bot
            </a>
          </div>
        </div>
      </section>

      {/* Estadísticas en Tiempo Real */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <DashboardStats />
        </div>
      </section>

      {/* Features Grid (Los 3 Pilares) */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900">Un ecosistema completo</h2>
            <p className="mt-2 text-lg text-slate-500">Tecnología y comunidad trabajando juntos.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Pilar 1: Alerta */}
            <div className="relative group bg-white p-8 rounded-2xl border border-slate-100 hover:border-red-100 hover:bg-red-50/30 transition-all duration-300 shadow-sm">
              <div className="absolute top-6 right-6 h-12 w-12 bg-red-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Alerta Temprana</h3>
              <p className="text-slate-600">Sensores LoRa autónomos que detectan inundaciones en segundos y activan sirenas automáticamente, incluso sin internet.</p>
            </div>
            {/* Pilar 2: Reporte */}
            <div className="relative group bg-white p-8 rounded-2xl border border-slate-100 hover:border-yellow-100 hover:bg-yellow-50/30 transition-all duration-300 shadow-sm">
              <div className="absolute top-6 right-6 h-12 w-12 bg-yellow-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Reporte Ciudadano</h3>
              <p className="text-slate-600">Cualquier vecino puede reportar incidentes (árboles, fugas, baches) en tiempo real enviando un simple mensaje de WhatsApp.</p>
            </div>
            {/* Pilar 3: Ayuda */}
            <div className="relative group bg-white p-8 rounded-2xl border border-slate-100 hover:border-blue-100 hover:bg-blue-50/30 transition-all duration-300 shadow-sm">
              <div className="absolute top-6 right-6 h-12 w-12 bg-blue-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Ayuda Vecinal</h3>
              <p className="text-slate-600">Conecta a quienes necesitan ayuda con quienes pueden ofrecerla. Solidaridad organizada y geolocalizada.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section id="mapa" className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900">Mapa de Actividad en Vivo</h2>
            <p className="mt-2 text-lg text-slate-500">Monitoreo en tiempo real de sensores y reportes con datos actualizados automáticamente.</p>
          </div>
          
          <LocationInfo />
          
          <MapView />
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-indigo-700">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">¿Listo para unirte a la red?</h2>
          <p className="mt-4 text-xl text-indigo-100">Empieza reportando o consulta el estado de tu zona ahora mismo.</p>
          <div className="mt-10 flex justify-center gap-4">
             <button className="bg-white text-indigo-600 px-8 py-3 rounded-xl font-semibold hover:bg-indigo-50 transition-colors shadow-lg">
              Enviar mensaje al Bot
            </button>
          </div>
        </div>
      </section>

      {/* Footer Simple */}
      <footer className="bg-slate-900 py-8 text-center text-slate-400 text-sm">
        <p>© 2025 Red ALTEA. Desarrollado por los Niños de Krystal.</p>
         <p>Glass Development Home</p>
      </footer>
    </div>
  );
}
