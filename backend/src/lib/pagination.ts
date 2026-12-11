export interface PaginationParams {
  page: number;
  limit: number;
  skip: number;
}

export function getPagination(
  pageValue: unknown,
  limitValue: unknown
): PaginationParams {
  const pageNumber = Number(pageValue);
  const limitNumber = Number(limitValue);

  const page =
    Number.isInteger(pageNumber) && pageNumber > 0
      ? pageNumber
      : 1;

  const limit =
    Number.isInteger(limitNumber) && limitNumber > 0
      ? Math.min(limitNumber, 100)
      : 10;

  return {
    page,
    limit,
    skip: (page - 1) * limit,
  };
}

export function getPaginationMeta(
  page: number,
  limit: number,
  total: number
) {
  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
}
