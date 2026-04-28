# Club Gimnasia Andina MVP

MVP en Next.js para mostrar informacion de un club de gimnasia, publicar planes, registrar datos de contacto y derivar el pago a Flow. Usa Prisma con Postgres para planes, inscripciones y pagos.

## Setup

1. Copia variables:

```bash
cp .env.example .env
```

2. Levanta Postgres:

```bash
docker compose up -d
```

3. Prepara Prisma:

```bash
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

4. Ejecuta la app:

```bash
npm run dev
```

## Flow

Por defecto `FLOW_MOCK_MODE=true` abre un checkout local en `/pago-demo/[paymentId]`. Para usar Flow real:

```env
FLOW_MOCK_MODE="false"
FLOW_ENV="sandbox"
FLOW_API_KEY="tu-api-key"
FLOW_SECRET_KEY="tu-secret-key"
APP_URL="https://tu-dominio-publico.cl"
```

Flow requiere URLs publicas para `urlConfirmation` y `urlReturn`. La implementacion usa `payment/create` para crear la orden y `payment/getStatus` para confirmar el estado.

## Verificacion

```bash
npm test
npm run build
```
