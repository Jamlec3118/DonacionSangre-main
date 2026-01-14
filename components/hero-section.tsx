import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Heart, MapPin, Clock, Shield } from "lucide-react"

export function HeroSection() {
  return (
    <section className="py-20 px-4">
      <div className="container mx-auto text-center">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-6xl font-bold text-balance mb-6">
            Salvando Vidas a Través de la
            <span className="text-primary"> Donación de Sangre</span>
          </h1>
          <p className="text-xl text-muted-foreground text-pretty mb-8 max-w-2xl mx-auto">
            Plataforma integral que conecta donantes, pacientes, hospitales y bancos de sangre para gestionar
            eficientemente las donaciones y solicitudes de sangre.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button size="lg" className="text-lg px-8">
              <Heart className="h-5 w-5 mr-2" />
              Donar Sangre
            </Button>
            <Button variant="outline" size="lg" className="text-lg px-8 bg-transparent">
              <MapPin className="h-5 w-5 mr-2" />
              Buscar Sangre
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="border-primary/20">
              <CardContent className="p-6 text-center">
                <Clock className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Tiempo Real</h3>
                <p className="text-sm text-muted-foreground">
                  Inventario actualizado en tiempo real para respuesta inmediata
                </p>
              </CardContent>
            </Card>

            <Card className="border-primary/20">
              <CardContent className="p-6 text-center">
                <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Búsqueda Geográfica</h3>
                <p className="text-sm text-muted-foreground">
                  Encuentra donantes y bancos de sangre cercanos automáticamente
                </p>
              </CardContent>
            </Card>

            <Card className="border-primary/20">
              <CardContent className="p-6 text-center">
                <Shield className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Seguridad Total</h3>
                <p className="text-sm text-muted-foreground">
                  Trazabilidad completa y protección de datos médicos sensibles
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  )
}
