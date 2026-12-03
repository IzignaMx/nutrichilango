
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, Keyboard, Volume2, MousePointer, Smartphone, Globe } from 'lucide-react';

const Accessibility: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-brand-primary-lighter to-accent/20">
      {/* Header */}
      <div className="bg-gradient-to-r from-brand-primary via-brand-primary to-brand-primary-light text-primary-foreground py-16">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl font-bold mb-6 bg-gradient-to-r from-brand-accent to-brand-accent bg-clip-text text-transparent">
              Accesibilidad
            </h1>
            <p className="text-xl text-primary-foreground/90 leading-relaxed">
              Trabajamos para que nuestra plataforma sea accesible para todas las personas
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Commitment */}
        <section className="mb-16" aria-labelledby="commitment-heading">
          <Card className="shadow-lg border-0 bg-card/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle id="commitment-heading" className="text-3xl text-center text-brand-primary flex items-center justify-center">
                <Globe className="w-8 h-8 mr-3 text-primary" aria-hidden="true" />
                Nuestro Compromiso con la Accesibilidad
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center mb-8">
                <p className="text-lg text-foreground leading-relaxed max-w-4xl mx-auto">
                  Creemos que el acceso a información nutricional y de precios debe estar 
                  disponible para <strong>todos los usuarios</strong>, independientemente de 
                  sus capacidades físicas, cognitivas o tecnológicas.
                </p>
              </div>
              <p className="text-center text-muted-foreground mb-6">No se ha acreditado la conformidad completa con WCAG 2.2 AA ni con otros estándares legales. Esta página describe objetivos y ayudas disponibles, no una certificación de accesibilidad.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="text-center">
                  <Badge className="bg-primary/10 text-primary text-lg px-4 py-2 mb-3">WCAG 2.2 AA</Badge>
                  <p className="text-muted-foreground text-sm">Objetivo del proyecto</p>
                </div>
                <div className="text-center">
                  <Badge className="bg-brand-success/10 text-brand-success text-lg px-4 py-2 mb-3">Teclado</Badge>
                  <p className="text-muted-foreground text-sm">Revisión continua</p>
                </div>
                <div className="text-center">
                  <Badge className="bg-secondary/30 text-secondary-foreground text-lg px-4 py-2 mb-3">Lectores de pantalla</Badge>
                  <p className="text-muted-foreground text-sm">Pruebas pendientes</p>
                </div>
                <div className="text-center">
                  <Badge className="bg-brand-accent/10 text-brand-accent text-lg px-4 py-2 mb-3">Móvil</Badge>
                  <p className="text-muted-foreground text-sm">Revisión continua</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Features */}
        <section className="mb-16" aria-labelledby="features-heading">
          <h2 id="features-heading" className="text-3xl font-bold text-center mb-12 text-brand-primary">
            Objetivos y ayudas de accesibilidad
          </h2>

          <Tabs defaultValue="visual" className="space-y-6">
            <TabsList className="grid h-auto w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 bg-card/80 backdrop-blur-sm">
              <TabsTrigger value="visual">Visual</TabsTrigger>
              <TabsTrigger value="keyboard">Teclado</TabsTrigger>
              <TabsTrigger value="screen-reader">Lectores</TabsTrigger>
              <TabsTrigger value="motor">Motor</TabsTrigger>
              <TabsTrigger value="cognitive">Cognitivo</TabsTrigger>
              <TabsTrigger value="mobile">Móvil</TabsTrigger>
            </TabsList>

            <TabsContent value="visual" className="space-y-6">
              <Card className="shadow-lg border-0 bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-primary">
                    <Eye className="w-6 h-6 mr-3" aria-hidden="true" />
                    Accesibilidad Visual
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-brand-primary mb-3">Objetivos de contraste y colores</h4>
                      <ul className="space-y-2 text-muted-foreground list-disc pl-5" role="list">
                        <li>Ratio de contraste mínimo 4.5:1 para texto normal</li>
                        <li>Ratio de contraste mínimo 3:1 para elementos grandes</li>
                        <li>Mayor contraste cuando sea posible</li>
                        <li>Información no dependiente solo del color</li>
                        <li>Distinguir información sin depender de diferencias de color</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-primary mb-3">Objetivos de tipografía y zoom</h4>
                      <ul className="space-y-2 text-muted-foreground list-disc pl-5" role="list">
                        <li>Fuentes legibles y de buen tamaño</li>
                        <li>Comprobar el zoom hasta 200% sin pérdida de funcionalidad</li>
                        <li>Espaciado adecuado entre líneas y párrafos</li>
                        <li>Texto escalable</li>
                        <li>Personalización disponible en el navegador</li>
                      </ul>
                    </div>
                  </div>
                  
                  <Alert className="border-primary/20 bg-primary/5">
                    <Eye className="h-4 w-4 text-primary" />
                    <AlertDescription className="text-primary">
                      <strong>Tip para usuarios con baja visión:</strong> Puedes usar Ctrl + Plus para 
                      aumentar el zoom, o ajustar el tamaño de fuente en la configuración de tu navegador.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="keyboard" className="space-y-6">
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-green-700">
                    <Keyboard className="w-6 h-6 mr-3" aria-hidden="true" />
                    Navegación por Teclado
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-700 mb-2">Navegación por teclado</h4>
                      <p className="text-gray-600 text-sm mb-3">
                        Estas teclas permiten navegar por elementos interactivos. La cobertura completa de tareas sigue en revisión.
                      </p>
                      <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                        <li><kbd className="bg-gray-200 px-2 py-1 rounded">Tab</kbd> - Navegar hacia adelante</li>
                        <li><kbd className="bg-gray-200 px-2 py-1 rounded">Shift + Tab</kbd> - Navegar hacia atrás</li>
                        <li><kbd className="bg-gray-200 px-2 py-1 rounded">Enter</kbd> - Activar botones y enlaces</li>
                        <li><kbd className="bg-gray-200 px-2 py-1 rounded">Espacio</kbd> - Activar checkboxes</li>
                        <li><kbd className="bg-gray-200 px-2 py-1 rounded">Flechas</kbd> - Navegar en menús</li>
                      </ul>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-blue-700 mb-2">Objetivos de foco visible</h4>
                      <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                        <li>Indicador de foco visible en los elementos interactivos</li>
                        <li>Orden lógico de tabulación</li>
                        <li>Conservar el foco dentro de los diálogos abiertos</li>
                        <li>Enlaces para saltar al contenido</li>
                      </ul>
                    </div>

                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-yellow-700 mb-2">Ayudas disponibles</h4>
                      <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                        <li>Usa Tab al entrar a una página para mostrar el enlace «Saltar al contenido principal».</li>
                        <li><kbd className="bg-gray-200 px-2 py-1 rounded">Esc</kbd> - Cerrar modales</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="screen-reader" className="space-y-6">
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-purple-700">
                    <Volume2 className="w-6 h-6 mr-3" aria-hidden="true" />
                    Compatibilidad con Lectores de Pantalla
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="bg-purple-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-purple-700 mb-2">Objetivos de estructura semántica</h4>
                      <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                        <li>Uso de HTML5 semántico (header, nav, main, section, article)</li>
                        <li>Jerarquía de encabezados coherente (H1-H6)</li>
                        <li>Landmarks ARIA para navegación</li>
                        <li>Listas y tablas estructuradas</li>
                      </ul>
                    </div>

                    <div className="bg-indigo-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-indigo-700 mb-2">Objetivos de etiquetas y descripciones</h4>
                      <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                        <li>Texto alternativo cuando la imagen aporta información</li>
                        <li>Etiquetas asociadas con los controles de formulario</li>
                        <li>Descripciones ARIA donde es necesario</li>
                        <li>Estados dinámicos comunicados (aria-live)</li>
                      </ul>
                    </div>

                    <div className="bg-pink-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-pink-700 mb-2">Tecnologías para verificar</h4>
                      <p className="text-gray-600 text-sm mb-2">Pendiente de verificación con lectores de pantalla en dispositivos reales.</p>
                      <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                        <li>NVDA (Windows)</li>
                        <li>JAWS (Windows)</li>
                        <li>VoiceOver (macOS/iOS)</li>
                        <li>TalkBack (Android)</li>
                        <li>Orca (Linux)</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="motor" className="space-y-6">
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-orange-700">
                    <MousePointer className="w-6 h-6 mr-3" aria-hidden="true" />
                    Accesibilidad Motora
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-orange-600 mb-3">Objetivos de áreas de interacción</h4>
                      <ul className="space-y-2 text-gray-600 list-disc pl-5" role="list">
                        <li>Procurar objetivos táctiles amplios y separados</li>
                        <li>Espaciado adecuado entre elementos clickables</li>
                        <li>Enlaces con área de click extendida</li>
                        <li>Tolerancia para clicks imprecisos</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-orange-600 mb-3">Objetivos de tiempos y movimientos</h4>
                      <ul className="space-y-2 text-gray-600 list-disc pl-5" role="list">
                        <li>Sin límites de tiempo estrictos</li>
                        <li>Alternativas a arrastrar y soltar cuando se use</li>
                        <li>Alternativas para gestos complejos</li>
                        <li>Cancelación de acciones accidentales</li>
                      </ul>
                    </div>
                  </div>
                  
                  <Alert className="border-orange-200 bg-orange-50">
                    <MousePointer className="h-4 w-4 text-orange-600" />
                    <AlertDescription className="text-orange-800">
                      <strong>Dispositivos de asistencia:</strong> falta verificar el funcionamiento con controles por interruptor, seguimiento ocular y otros dispositivos adaptativos.
                    </AlertDescription>
                  </Alert>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="cognitive" className="space-y-6">
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-red-700">
                    <Globe className="w-6 h-6 mr-3" aria-hidden="true" />
                    Accesibilidad Cognitiva
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="bg-red-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-red-700 mb-2">Objetivos de navegación consistente</h4>
                      <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                        <li>Estructura y navegación consistentes</li>
                        <li>Referencias para orientarse dentro del sitio</li>
                        <li>Menús y patrones de navegación predecibles</li>
                        <li>Indicadores de ubicación actual</li>
                      </ul>
                    </div>

                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-green-700 mb-2">Objetivos de contenido claro</h4>
                      <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                        <li>Lenguaje simple y directo</li>
                        <li>Instrucciones claras y específicas</li>
                        <li>Organización lógica de la información</li>
                        <li>Iconos acompañados de una etiqueta cuando sea necesario</li>
                      </ul>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-blue-700 mb-2">Objetivos de ayuda y retroalimentación</h4>
                      <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                        <li>Mensajes de error descriptivos y constructivos</li>
                        <li>Confirmaciones para acciones importantes</li>
                        <li>Ayuda contextual disponible</li>
                        <li>Prevención de errores comunes</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="mobile" className="space-y-6">
              <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center text-teal-700">
                    <Smartphone className="w-6 h-6 mr-3" aria-hidden="true" />
                    Accesibilidad Móvil
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold text-teal-600 mb-3">Objetivos de diseño adaptable</h4>
                      <ul className="space-y-2 text-gray-600 list-disc pl-5" role="list">
                        <li>Adaptación a pantallas pequeñas</li>
                        <li>Botones de tamaño apropiado para touch</li>
                        <li>Menús de navegación optimizados</li>
                        <li>Contenido reorganizado para móvil</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold text-teal-600 mb-3">Tecnologías asistivas por verificar</h4>
                      <ul className="space-y-2 text-gray-600 list-disc pl-5" role="list">
                        <li>VoiceOver (iOS)</li>
                        <li>TalkBack (Android)</li>
                        <li>Switch Control</li>
                        <li>Voice Control</li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="bg-teal-50 p-4 rounded-lg">
                    <h4 className="font-semibold text-teal-700 mb-2">Objetivos de gestos y orientación</h4>
                    <ul className="space-y-1 text-gray-600 text-sm list-disc pl-5" role="list">
                      <li>Verificar el uso en orientación vertical y horizontal</li>
                      <li>Gestos simples y estándar</li>
                      <li>Alternativas para gestos complejos</li>
                      <li>No hay dependencia de movimientos del dispositivo</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </section>

        {/* Testing and Validation */}
        <section className="mb-16" aria-labelledby="testing-heading">
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle id="testing-heading" className="text-2xl text-center text-gray-800">
                Pruebas y Validación
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-700 mb-3">Herramientas previstas para la revisión</h4>
                  <ul className="space-y-2 text-gray-600 list-disc pl-5" role="list">
                    <li>WAVE Web Accessibility Evaluator</li>
                    <li>axe DevTools</li>
                    <li>Lighthouse Accessibility Audit</li>
                    <li>Color Contrast Analyzers</li>
                    <li>Validadores de HTML y ARIA</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-700 mb-3">Pruebas con usuarios pendientes</h4>
                  <ul className="space-y-2 text-gray-600 list-disc pl-5" role="list">
                    <li>Usuarios de lectores de pantalla</li>
                    <li>Navegación solo con teclado</li>
                    <li>Usuarios con baja visión</li>
                    <li>Dispositivos móviles con tecnologías asistivas</li>
                    <li>Revisión por expertos en accesibilidad</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Report Issues */}
        <section aria-labelledby="report-heading">
          <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle id="report-heading" className="text-2xl text-center text-indigo-800">
                Reportar Problemas de Accesibilidad
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center bg-indigo-50 p-6 rounded-lg">
                <p className="text-gray-700 leading-relaxed mb-6">
                  Si encuentras barreras de accesibilidad en nuestro sitio, por favor contáctanos. 
                  Tu reporte puede ayudarnos a identificar las barreras que debemos revisar y priorizar.
                </p>
                <div className="space-y-4">
                  <p className="text-indigo-800">
                    <strong>Email para accesibilidad:</strong>
                    <a href="mailto:dev@izignamx.com?subject=Reporte de Accesibilidad" 
                       className="ml-1 underline hover:text-indigo-900">
                      dev@izignamx.com
                    </a>
                  </p>
                  <p className="text-gray-600 text-sm">
                    Si lo deseas, incluye la página, los pasos para observar el problema y tu navegador o tecnología asistiva. No envíes datos personales o de salud.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
};

export default Accessibility;
