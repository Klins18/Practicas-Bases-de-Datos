# Evidencia EXPLAIN del reporte de ventas

Base: gym_ucsp (PostgreSQL local). Prueba realizada con 100 000 ventas y 100 000 detalles sintéticos dentro de una transacción.
Consulta evaluada: reporte de ventas por producto, filtrado por una fecha.
El script revierte los datos y los cambios temporales de índices con ROLLBACK; después vuelve a analizar las tablas con los datos reales.
Reproducción: pruebas/explicar_indices_ventas.sql.

Resumen de esta ejecución:
- Antes: el plan hizo escaneos secuenciales de venta y detalle_venta; examinó 100 000 detalles para devolver 274 filas del día filtrado.
- Después: usó Bitmap Index Scan con idx_venta_fecha y luego Index Scan con idx_detalle_venta_venta.
- Tiempo observado en esta ejecución: 18.527 ms antes y 6.109 ms después.
- Es una ejecución con datos sintéticos y una sola medición; los tiempos pueden variar según caché y hardware. La evidencia principal es el cambio de plan y el uso de ambos índices.

## Plan antes de los índices

```text
Sort  (cost=4068.21..4068.43 rows=88 width=170) (actual time=18.447..18.450 rows=1.00 loops=1)
  Sort Key: ((sum(((d.cantidad)::numeric * d.precio_historico)))::numeric(18,2)) DESC, (sum(d.cantidad)) DESC, p.nombre_producto
  Sort Method: quicksort  Memory: 25kB
  Buffers: shared hit=1279
  ->  GroupAggregate  (cost=4057.26..4065.37 rows=88 width=170) (actual time=18.365..18.367 rows=1.00 loops=1)
        Group Key: p.id_producto
        Filter: (sum(d.cantidad) >= 1)
        Buffers: shared hit=1276
        ->  Sort  (cost=4057.26..4057.91 rows=263 width=151) (actual time=18.265..18.277 rows=274.00 loops=1)
              Sort Key: p.id_producto
              Sort Method: quicksort  Memory: 39kB
              Buffers: shared hit=1276
              ->  Nested Loop  (cost=2140.44..4046.68 rows=263 width=151) (actual time=5.749..18.173 rows=274.00 loops=1)
                    Buffers: shared hit=1276
                    ->  Hash Join  (cost=2140.29..4039.80 rows=263 width=13) (actual time=5.700..17.979 rows=274.00 loops=1)
                          Hash Cond: (d.id_venta = v.id_venta)
                          Buffers: shared hit=1274
                          ->  Seq Scan on detalle_venta d  (cost=0.00..1637.00 rows=100000 width=17) (actual time=0.029..5.049 rows=100000.00 loops=1)
                                Buffers: shared hit=637
                          ->  Hash  (cost=2137.00..2137.00 rows=263 width=4) (actual time=5.660..5.661 rows=274.00 loops=1)
                                Buckets: 1024  Batches: 1  Memory Usage: 18kB
                                Buffers: shared hit=637
                                ->  Seq Scan on venta v  (cost=0.00..2137.00 rows=263 width=4) (actual time=0.010..5.606 rows=274.00 loops=1)
                                      Filter: ((fecha_venta >= '2099-01-01'::date) AND (fecha_venta <= '2099-01-01'::date))
                                      Rows Removed by Filter: 99726
                                      Buffers: shared hit=637
                    ->  Memoize  (cost=0.16..0.18 rows=1 width=142) (actual time=0.000..0.000 rows=1.00 loops=274)
                          Cache Key: d.id_producto
                          Cache Mode: logical
                          Hits: 273  Misses: 1  Evictions: 0  Overflows: 0  Memory Usage: 1kB
                          Buffers: shared hit=2
                          ->  Index Scan using pk_producto on producto p  (cost=0.15..0.17 rows=1 width=142) (actual time=0.019..0.019 rows=1.00 loops=1)
                                Index Cond: (id_producto = d.id_producto)
                                Index Searches: 1
                                Buffers: shared hit=2
Planning:
  Buffers: shared hit=129
Planning Time: 0.993 ms
Execution Time: 18.527 ms
```

## Plan después de los índices

```text
Sort  (cost=2258.49..2258.72 rows=91 width=170) (actual time=6.043..6.046 rows=1.00 loops=1)
  Sort Key: ((sum(((d.cantidad)::numeric * d.precio_historico)))::numeric(18,2)) DESC, (sum(d.cantidad)) DESC, p.nombre_producto
  Sort Method: quicksort  Memory: 25kB
  Buffers: shared hit=828 read=272
  ->  GroupAggregate  (cost=2247.14..2255.53 rows=91 width=170) (actual time=6.034..6.036 rows=1.00 loops=1)
        Group Key: p.id_producto
        Filter: (sum(d.cantidad) >= 1)
        Buffers: shared hit=828 read=272
        ->  Sort  (cost=2247.14..2247.82 rows=272 width=151) (actual time=5.943..5.957 rows=274.00 loops=1)
              Sort Key: p.id_producto
              Sort Method: quicksort  Memory: 39kB
              Buffers: shared hit=828 read=272
              ->  Nested Loop  (cost=7.53..2236.14 rows=272 width=151) (actual time=0.291..5.859 rows=274.00 loops=1)
                    Buffers: shared hit=828 read=272
                    ->  Nested Loop  (cost=7.37..2229.03 rows=272 width=13) (actual time=0.272..5.655 rows=274.00 loops=1)
                          Buffers: shared hit=826 read=272
                          ->  Bitmap Heap Scan on venta v  (cost=7.08..509.99 rows=272 width=4) (actual time=0.249..0.522 rows=274.00 loops=1)
                                Recheck Cond: ((fecha_venta >= '2099-01-01'::date) AND (fecha_venta <= '2099-01-01'::date))
                                Heap Blocks: exact=274
                                Buffers: shared hit=276
                                ->  Bitmap Index Scan on idx_venta_fecha  (cost=0.00..7.01 rows=272 width=0) (actual time=0.040..0.040 rows=274.00 loops=1)
                                      Index Cond: ((fecha_venta >= '2099-01-01'::date) AND (fecha_venta <= '2099-01-01'::date))
                                      Index Searches: 1
                                      Buffers: shared hit=2
                          ->  Index Scan using idx_detalle_venta_venta on detalle_venta d  (cost=0.29..6.31 rows=1 width=17) (actual time=0.018..0.018 rows=1.00 loops=274)
                                Index Cond: (id_venta = v.id_venta)
                                Index Searches: 274
                                Buffers: shared hit=550 read=272
                    ->  Memoize  (cost=0.16..0.18 rows=1 width=142) (actual time=0.000..0.000 rows=1.00 loops=274)
                          Cache Key: d.id_producto
                          Cache Mode: logical
                          Hits: 273  Misses: 1  Evictions: 0  Overflows: 0  Memory Usage: 1kB
                          Buffers: shared hit=2
                          ->  Index Scan using pk_producto on producto p  (cost=0.15..0.17 rows=1 width=142) (actual time=0.013..0.013 rows=1.00 loops=1)
                                Index Cond: (id_producto = d.id_producto)
                                Index Searches: 1
                                Buffers: shared hit=2
Planning:
  Buffers: shared hit=63 read=7
Planning Time: 0.556 ms
Execution Time: 6.109 ms
```
