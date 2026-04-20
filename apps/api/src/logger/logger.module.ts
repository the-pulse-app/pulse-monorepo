import { Module } from '@nestjs/common';
import { LoggerModule as PinoLoggerModule } from 'nestjs-pino';

@Module({
  imports: [
    PinoLoggerModule.forRoot({
      pinoHttp: {
        transport:
          process.env.NODE_ENV === 'development'
            ? {
                target: 'pino-pretty',
                options: {
                  colorize: true,
                  levelFirst: true,
                  translateTime: 'yyyy-mm-dd HH:MM:ss',
                  ignore: 'pid,hostname',
                  singleLine: false,
                },
              }
            : undefined,
        level: process.env.LOG_LEVEL || 'info',
        serializers: {
          req: (req) => ({
            id: req.id,
            method: req.method,
            url: req.url,
            query: req.query,
            params: req.params,
            headers: {
              host: req.headers.host,
              'user-agent': req.headers['user-agent'],
              'content-type': req.headers['content-type'],
              authorization: req.headers.authorization
                ? '[REDACTED]'
                : undefined,
            },
            body: req.body,
            remoteAddress: req.remoteAddress,
            remotePort: req.remotePort,
          }),
          res: (res) => ({
            statusCode: res.statusCode,
            statusMessage: res.statusMessage,
            headers: {
              'content-type': res.headers?.['content-type'],
              'content-length': res.headers?.['content-length'],
            },
          }),
        },
        customLogLevel: function (req, res, err) {
          if (res.statusCode >= 400 && res.statusCode < 500) {
            return 'warn';
          } else if (res.statusCode >= 500 || err) {
            return 'silent';
          } else if (res.statusCode >= 300 && res.statusCode < 400) {
            return 'silent';
          }
          return 'info';
        },
        customSuccessMessage: function (req, res) {
          if (res.statusCode === 404) {
            return `Resource not found`;
          }
          return `${req.method} ${req.url} completed`;
        },
        customErrorMessage: function (req, res) {
          return `${req.method} ${req.url} errored with status ${res.statusCode}`;
        },
      },
    }),
  ],
  exports: [PinoLoggerModule],
})
export class LoggerModule {}
