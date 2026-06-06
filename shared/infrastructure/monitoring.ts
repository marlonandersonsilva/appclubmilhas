import { metrics, context } from '@opentelemetry/api';
import {
  MeterProvider,
  PeriodicExhaustiveMetricReader,
} from '@opentelemetry/sdk-metrics';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

export const initializeMetrics = (serviceName: string) => {
  const exporter = new PrometheusExporter({
    port: process.env.METRICS_PORT ? parseInt(process.env.METRICS_PORT) : 9090,
    endpoint: '/metrics',
  }, () => {
    console.log('Prometheus metrics server started on port 9090');
  });

  const meterProvider = new MeterProvider({
    resource: Resource.default().merge(
      new Resource({
        [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
      }),
    ),
    readers: [exporter],
  });

  metrics.setGlobalMeterProvider(meterProvider);

  return meterProvider;
};

export const createMeters = (serviceName: string) => {
  const meter = metrics.getMeter(serviceName);

  // Create common metrics
  const httpRequestDuration = meter.createHistogram('http_request_duration_seconds', {
    unit: 's',
    description: 'HTTP request latency',
  });

  const httpRequestTotal = meter.createCounter('http_requests_total', {
    unit: '1',
    description: 'Total HTTP requests',
  });

  const databaseQueryDuration = meter.createHistogram('db_query_duration_seconds', {
    unit: 's',
    description: 'Database query latency',
  });

  const cacheHitRate = meter.createUpDownCounter('cache_hits_total', {
    unit: '1',
    description: 'Cache hit counter',
  });

  const activeDatabaseConnections = meter.createUpDownCounter('db_connections_active', {
    unit: '1',
    description: 'Active database connections',
  });

  return {
    httpRequestDuration,
    httpRequestTotal,
    databaseQueryDuration,
    cacheHitRate,
    activeDatabaseConnections,
  };
};

export const getContext = () => context.active();
