"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Heart, Search, Phone, Mail, MessageCircle, Book, Users, Shield, HelpCircle } from "lucide-react"
import { useState } from "react"

export function HelpCenter() {
  const [searchQuery, setSearchQuery] = useState("")

  const faqItems = [
    {
      category: "Donación",
      items: [
        {
          question: "¿Quién puede donar sangre?",
          answer:
            "Pueden donar sangre personas entre 18 y 65 años, con peso mínimo de 50kg, que gocen de buena salud y cumplan con los criterios médicos establecidos.",
        },
        {
          question: "¿Con qué frecuencia puedo donar?",
          answer:
            "Los hombres pueden donar cada 2 meses y las mujeres cada 3 meses. Es importante respetar estos intervalos para mantener niveles saludables de hierro.",
        },
        {
          question: "¿Qué debo hacer antes de donar?",
          answer:
            "Descansar bien, comer adecuadamente, beber suficiente agua y traer identificación oficial. Evitar alcohol 24 horas antes y no fumar 2 horas antes.",
        },
      ],
    },
    {
      category: "Proceso",
      items: [
        {
          question: "¿Cuánto tiempo toma el proceso de donación?",
          answer:
            "El proceso completo toma aproximadamente 45-60 minutos, incluyendo registro, evaluación médica, donación (8-10 minutos) y recuperación.",
        },
        {
          question: "¿Es seguro donar sangre?",
          answer:
            "Sí, es completamente seguro. Se utilizan materiales estériles desechables y personal médico capacitado supervisa todo el proceso.",
        },
        {
          question: "¿Qué pasa con mi sangre después de donar?",
          answer:
            "La sangre se analiza, procesa y separa en componentes. Se realizan pruebas de seguridad antes de ser distribuida a hospitales.",
        },
      ],
    },
    {
      category: "Técnico",
      items: [
        {
          question: "¿Cómo actualizo mi perfil?",
          answer:
            "Ve a Configuración > Perfil para actualizar tu información personal, médica y preferencias de notificación.",
        },
        {
          question: "¿Cómo programo una cita?",
          answer:
            "Usa la sección 'Citas' en tu panel, selecciona fecha, hora y centro de donación. Recibirás confirmación por email.",
        },
        {
          question: "¿Puedo cancelar mi cita?",
          answer:
            "Sí, puedes cancelar hasta 2 horas antes de tu cita desde tu panel de usuario o contactando al centro directamente.",
        },
      ],
    },
  ]

  const contactOptions = [
    {
      icon: Phone,
      title: "Teléfono",
      description: "Línea de atención 24/7",
      contact: "+34 900 123 456",
      action: "Llamar",
    },
    {
      icon: Mail,
      title: "Email",
      description: "Respuesta en 24 horas",
      contact: "soporte@donablood.es",
      action: "Enviar Email",
    },
    {
      icon: MessageCircle,
      title: "Chat en Vivo",
      description: "Lun-Vie 8:00-20:00",
      contact: "Disponible ahora",
      action: "Iniciar Chat",
    },
  ]

  const guides = [
    {
      title: "Guía del Donante",
      description: "Todo lo que necesitas saber sobre el proceso de donación",
      icon: Heart,
      topics: ["Preparación", "Proceso", "Recuperación", "Seguimiento"],
    },
    {
      title: "Manual del Usuario",
      description: "Cómo usar la plataforma DonaBlood",
      icon: Book,
      topics: ["Registro", "Perfil", "Citas", "Notificaciones"],
    },
    {
      title: "Preguntas Frecuentes",
      description: "Respuestas a las consultas más comunes",
      icon: HelpCircle,
      topics: ["Elegibilidad", "Seguridad", "Proceso", "Resultados"],
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Centro de Ayuda</h1>
              <p className="text-muted-foreground">Encuentra respuestas y obtén soporte</p>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold">DonaBlood</span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Search */}
          <Card>
            <CardContent className="p-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar en el centro de ayuda..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardContent>
          </Card>

          {/* Quick Help */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {guides.map((guide, index) => {
              const Icon = guide.icon
              return (
                <Card key={index} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Icon className="h-6 w-6 text-primary" />
                      <CardTitle className="text-lg">{guide.title}</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4">{guide.description}</p>
                    <div className="space-y-1">
                      {guide.topics.map((topic, topicIndex) => (
                        <div key={topicIndex} className="text-xs text-primary hover:underline cursor-pointer">
                          • {topic}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <Tabs defaultValue="faq" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="faq">Preguntas Frecuentes</TabsTrigger>
              <TabsTrigger value="contact">Contacto</TabsTrigger>
              <TabsTrigger value="resources">Recursos</TabsTrigger>
            </TabsList>

            <TabsContent value="faq" className="space-y-6">
              {faqItems.map((category, categoryIndex) => (
                <Card key={categoryIndex}>
                  <CardHeader>
                    <CardTitle>{category.category}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Accordion type="single" collapsible>
                      {category.items.map((item, itemIndex) => (
                        <AccordionItem key={itemIndex} value={`item-${categoryIndex}-${itemIndex}`}>
                          <AccordionTrigger className="text-left">{item.question}</AccordionTrigger>
                          <AccordionContent>{item.answer}</AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="contact" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {contactOptions.map((option, index) => {
                  const Icon = option.icon
                  return (
                    <Card key={index}>
                      <CardContent className="p-6 text-center">
                        <Icon className="h-8 w-8 text-primary mx-auto mb-4" />
                        <h3 className="font-semibold mb-2">{option.title}</h3>
                        <p className="text-sm text-muted-foreground mb-3">{option.description}</p>
                        <p className="font-medium mb-4">{option.contact}</p>
                        <Button className="w-full">{option.action}</Button>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Horarios de Atención</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-2">Soporte Técnico</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Lunes - Viernes:</span>
                          <span>8:00 - 20:00</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Sábados:</span>
                          <span>9:00 - 14:00</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Domingos:</span>
                          <span>Cerrado</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Emergencias Médicas</h4>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Disponible:</span>
                          <span>24/7</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Teléfono:</span>
                          <span className="text-primary">+34 900 URGENTE</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="resources" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Book className="h-5 w-5" />
                      Documentación
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Manual del Usuario (PDF)
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Guía de Donación (PDF)
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Criterios de Elegibilidad
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Política de Privacidad
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      Comunidad
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Foro de Donantes
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Testimonios
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Blog DonaBlood
                    </Button>
                    <Button variant="outline" className="w-full justify-start bg-transparent">
                      Eventos y Campañas
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Seguridad y Privacidad
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Protección de Datos</h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li>• Cifrado de extremo a extremo</li>
                        <li>• Cumplimiento GDPR</li>
                        <li>• Auditorías de seguridad regulares</li>
                        <li>• Control de acceso basado en roles</li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">Tus Derechos</h4>
                      <ul className="space-y-2 text-sm text-muted-foreground">
                        <li>• Acceso a tus datos</li>
                        <li>• Rectificación de información</li>
                        <li>• Eliminación de cuenta</li>
                        <li>• Portabilidad de datos</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  )
}
