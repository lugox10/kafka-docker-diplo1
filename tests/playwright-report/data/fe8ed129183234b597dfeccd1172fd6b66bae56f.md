# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e-async.spec.ts >> Automatización de Flujos Asíncronos con Kafka >> TestPlan Distribución - 80% de casos por debajo de 20s (simulación controlada)
- Location: e2e-async.spec.ts:146:7

# Error details

```
Error: expect(received).toBeGreaterThanOrEqual(expected)

Expected: >= 0.8
Received:    0.1
```

# Test source

```ts
  71  |         checkpointSeconds: secondMark,
  72  |         status: currentStatus
  73  |       });
  74  |       console.log(` Checkpoint ${secondMark}s -> ${currentStatus}`);
  75  |     }
  76  | 
  77  |     const terminal = await waitForTerminalStatus(request, tx.id, 30000);
  78  |     expect(terminal.status).toBe('APROBADO');
  79  | 
  80  |     const approvedAtMs = Date.now() - startedAt;
  81  |     const summary = {
  82  |       approvedAtMs,
  83  |       approvedAtSeconds: Number((approvedAtMs / 1000).toFixed(2)),
  84  |       checkpoints
  85  |     };
  86  | 
  87  |     await test.info().attach('tiempo-respuesta-kafka', {
  88  |       contentType: 'application/json',
  89  |       body: Buffer.from(JSON.stringify(summary, null, 2), 'utf-8')
  90  |     });
  91  | 
  92  |     console.log(` Tiempo de respuesta hasta APROBADO: ${summary.approvedAtSeconds}s`);
  93  |   });
  94  | 
  95  |   test('TestPlan API - mismo target en pool y casos parametrizados (5/10/15)', async ({ request }) => {
  96  |     const sameTarget = '77777';
  97  |     const cases = [
  98  |       { name: 'TC_FAST_5', simulationProfile: 'FAST_5', speedFactor: 0.1 },
  99  |       { name: 'TC_FAST_10', simulationProfile: 'FAST_10', speedFactor: 0.1 },
  100 |       { name: 'TC_FAST_15', simulationProfile: 'FAST_15', speedFactor: 0.1 },
  101 |       { name: 'TC_SLOW_TIMEOUT', simulationProfile: 'SLOW_TIMEOUT', speedFactor: 0.05 }
  102 |     ];
  103 | 
  104 |     const created = [];
  105 |     for (const tc of cases) {
  106 |       const tx = await createTransfer(request, {
  107 |         target: sameTarget,
  108 |         amount: 150,
  109 |         simulationProfile: tc.simulationProfile,
  110 |         speedFactor: tc.speedFactor
  111 |       });
  112 |       created.push({ ...tc, id: tx.id });
  113 |     }
  114 | 
  115 |     const results = await Promise.all(created.map(async tx => {
  116 |       const terminal = await waitForTerminalStatus(request, tx.id, 35000);
  117 |       return {
  118 |         testCase: tx.name,
  119 |         id: tx.id,
  120 |         status: terminal.status,
  121 |         responseTimeMs: terminal.responseTimeMs,
  122 |         workerBucket: terminal.workerBucket,
  123 |         target: terminal.target
  124 |       };
  125 |     }));
  126 | 
  127 |     // Mismo target, IDs distintos.
  128 |     const ids = new Set(results.map(r => r.id));
  129 |     expect(ids.size).toBe(results.length);
  130 |     expect(results.every(r => r.target === sameTarget)).toBeTruthy();
  131 | 
  132 |     // Validaciones de comportamiento esperado por test case.
  133 |     const byCase = Object.fromEntries(results.map(r => [r.testCase, r]));
  134 |     expect(byCase.TC_FAST_5.status).toBe('APROBADO');
  135 |     expect(byCase.TC_FAST_10.status).toBe('APROBADO');
  136 |     expect(byCase.TC_FAST_15.status).toBe('APROBADO');
  137 |     expect(byCase.TC_SLOW_TIMEOUT.status).toBe('ERROR_TIMEOUT');
  138 | 
  139 |     // Reporte adjunto para evidencia del impacto/tiempos.
  140 |     await test.info().attach('testplan-api-pool-resultados', {
  141 |       contentType: 'application/json',
  142 |       body: Buffer.from(JSON.stringify({ results }, null, 2), 'utf-8')
  143 |     });
  144 |   });
  145 | 
  146 |   test('TestPlan Distribución - 80% de casos por debajo de 20s (simulación controlada)', async ({ request }) => {
  147 |     const target = '88888';
  148 |     const batchProfiles = [
  149 |       'FAST_5', 'FAST_10', 'FAST_15', 'FAST_10', 'FAST_15',
  150 |       'FAST_5', 'FAST_10', 'FAST_15', 'SLOW_TIMEOUT', 'SLOW_TIMEOUT'
  151 |     ];
  152 | 
  153 |     const created = [];
  154 |     for (const profile of batchProfiles) {
  155 |       const tx = await createTransfer(request, {
  156 |         target,
  157 |         amount: 200,
  158 |         simulationProfile: profile,
  159 |         speedFactor: 0.05
  160 |       });
  161 |       created.push(tx.id);
  162 |     }
  163 | 
  164 |     const results = await Promise.all(
  165 |       created.map(txId => waitForTerminalStatus(request, txId, 40000))
  166 |     );
  167 | 
  168 |     const under20s = results.filter(r => Number(r.responseTimeMs) < 20000).length;
  169 |     const ratio = under20s / results.length;
  170 | 
> 171 |     expect(ratio).toBeGreaterThanOrEqual(0.8);
      |                   ^ Error: expect(received).toBeGreaterThanOrEqual(expected)
  172 | 
  173 |     await test.info().attach('distribucion-80-20', {
  174 |       contentType: 'application/json',
  175 |       body: Buffer.from(
  176 |         JSON.stringify({
  177 |           total: results.length,
  178 |           under20s,
  179 |           ratio,
  180 |           responseTimesMs: results.map(r => r.responseTimeMs),
  181 |           statuses: results.map(r => r.status)
  182 |         }, null, 2),
  183 |         'utf-8'
  184 |       )
  185 |     });
  186 |   });
  187 | 
  188 | });
  189 | 
```