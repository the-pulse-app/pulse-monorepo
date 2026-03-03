const input = process.env.ORVAL_INPUT || 'http://localhost:3000/api-json';

export default {
    apiAxios: {
        input,
        output: {
            target: 'packages/api-client/src/generated/base',
            schemas: 'packages/api-client/src/generated/models',
            client: 'axios',
            mode: 'single',
            override: {
                mutator: { path: 'packages/api-client/src/mutator.ts', name: 'client' },
                useOperationId: true
            }
        }
    },
    apiReactQuery: {
        input,
        output: {
            target: 'packages/api-client/src/generated/react',
            schemas: 'packages/api-client/src/generated/models',
            client: 'react-query',
            mode: 'split',
            override: {
                mutator: { path: 'packages/api-client/src/mutator.ts', name: 'client' },
                useOperationId: true,
                // ensure hooks use TanStack v5
                reactQuery: { version: 5 }
            }
        }
    }
}


// export default {
//     apiAxios: {
//         input: 'http://localhost:3000/api-json',
//         output: {
// -           target: 'packages/api-client/src/generated/base',
// -           schemas: 'packages/api-client/src/generated/models',
// -           client: 'axios',
// -           mode: 'split',
// -           override: {
// -               mutator: { path: 'packages/api-client/src/mutator.ts', name: 'client' },
// -               useOperationId: true
// -           }
// +           target: 'packages/api-client/src/generated/base.ts',
// +           client: 'axios',
// +           mode: 'single',
// +           override: { useOperationId: true }
//         }
//     },
//     apiReactQuery: {
//         input: 'http://localhost:3000/api-json',
//         output: {
// -           target: 'packages/api-client/src/generated/react',
// -           schemas: 'packages/api-client/src/generated/models',
// -           client: 'react-query',
// -           mode: 'split',
// -           override: {
// -               mutator: { path: 'packages/api-client/src/mutator.ts', name: 'client' },
// -               useOperationId: true,
// -               // ensure hooks use TanStack v5
// -               reactQuery: { version: 5 }
// -           }
// +           target: 'packages/api-client/src/generated/react.ts',
// +           client: 'react-query',
// +           mode: 'single',
// +           override: { useOperationId: true, reactQuery: { version: 5 } }
//         }
//     }
// }
