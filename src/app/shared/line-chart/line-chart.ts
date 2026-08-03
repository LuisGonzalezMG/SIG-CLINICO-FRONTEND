import { Component, Input, signal } from '@angular/core';
import { DatePipe } from '@angular/common';

export interface PuntoSerie {
  fecha: string;
  valor: number;
}

@Component({
  selector: 'app-line-chart',
  imports: [DatePipe],
  templateUrl: './line-chart.html',
  styleUrl: './line-chart.scss',
})
export class LineChart {
  @Input() puntos: PuntoSerie[] = [];
  @Input() unidadMedida = '';
  @Input() titulo = 'Tendencia';

  readonly hoverIndex = signal<number | null>(null);
  readonly showTable = signal(false);

  readonly width = 640;
  readonly height = 220;
  readonly marginLeft = 48;
  readonly marginRight = 16;
  readonly marginTop = 16;
  readonly marginBottom = 28;

  private get plotWidth(): number {
    return this.width - this.marginLeft - this.marginRight;
  }

  private get plotHeight(): number {
    return this.height - this.marginTop - this.marginBottom;
  }

  private get valores(): number[] {
    return this.puntos.map((p) => p.valor);
  }

  private get minValor(): number {
    return this.valores.length ? Math.min(...this.valores) : 0;
  }

  private get maxValor(): number {
    return this.valores.length ? Math.max(...this.valores) : 1;
  }

  xForIndex(i: number): number {
    if (this.puntos.length <= 1) {
      return this.marginLeft + this.plotWidth / 2;
    }
    return this.marginLeft + (i / (this.puntos.length - 1)) * this.plotWidth;
  }

  yForValue(v: number): number {
    const min = this.minValor;
    const max = this.maxValor;
    const range = max - min || 1;
    return this.marginTop + this.plotHeight - ((v - min) / range) * this.plotHeight;
  }

  pathD(): string {
    return this.puntos
      .map((p, i) => `${i === 0 ? 'M' : 'L'}${this.xForIndex(i)},${this.yForValue(p.valor)}`)
      .join(' ');
  }

  ultimoPunto(): PuntoSerie | null {
    return this.puntos.length ? this.puntos[this.puntos.length - 1] : null;
  }

  yTicks(): { value: number; y: number }[] {
    const min = this.minValor;
    const max = this.maxValor;

    if (min === max) {
      return [{ value: this.redondear(min), y: this.yForValue(min) }];
    }

    const pasos = 4;
    return Array.from({ length: pasos + 1 }, (_, i) => {
      const value = min + ((max - min) * i) / pasos;
      return { value: this.redondear(value), y: this.yForValue(value) };
    }).reverse();
  }

  onPointerMove(event: PointerEvent): void {
    if (this.puntos.length === 0) {
      return;
    }

    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    const escala = this.width / rect.width;
    const xEnViewBox = (event.clientX - rect.left) * escala;

    let masCercano = 0;
    let distanciaMinima = Infinity;
    for (let i = 0; i < this.puntos.length; i++) {
      const distancia = Math.abs(this.xForIndex(i) - xEnViewBox);
      if (distancia < distanciaMinima) {
        distanciaMinima = distancia;
        masCercano = i;
      }
    }
    this.hoverIndex.set(masCercano);
  }

  onPointerLeave(): void {
    this.hoverIndex.set(null);
  }

  readonly tooltipWidth = 130;

  tooltipX(): number {
    const i = this.hoverIndex();
    if (i === null) {
      return 0;
    }
    const x = this.xForIndex(i);
    return Math.min(x + 8, this.width - this.marginRight - this.tooltipWidth);
  }

  tooltipY(): number {
    const i = this.hoverIndex();
    if (i === null) {
      return 0;
    }
    return Math.max(this.marginTop, this.yForValue(this.puntos[i].valor) - 48);
  }

  private redondear(v: number): number {
    return Math.round(v * 100) / 100;
  }
}
