import { map, OperatorFunction } from 'rxjs';
import { ApiResponse } from '../models/api-response.model';

export function unwrap<T>(): OperatorFunction<ApiResponse<T>, T> {
  return map((response) => response.data as T);
}
