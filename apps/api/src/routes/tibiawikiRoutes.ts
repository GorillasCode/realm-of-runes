import type { NextFunction, Request, Response } from "express";
import { Router } from "express";
import { env } from "../config/env.js";
import { AppError } from "../lib/errors.js";

export const tibiawikiRoutes = Router();

const ALLOWED_UPSTREAM_PREFIXES = [
  "/api/creatures",
  "/api/items",
  "/api/huntingplaces",
  "/api/locations",
] as const;

function isAllowedUpstreamPath(pathWithQuery: string): boolean {
  const pathOnly = pathWithQuery.split("?")[0] ?? pathWithQuery;
  return ALLOWED_UPSTREAM_PREFIXES.some(
    (p) => pathOnly === p || pathOnly.startsWith(`${p}/`)
  );
}

function upstreamUrl(pathWithQuery: string): string {
  const base = env.tibiawikiApiBase.replace(/\/$/, "");
  if (!isAllowedUpstreamPath(pathWithQuery)) {
    throw new AppError(500, "Invalid TibiaWiki proxy path");
  }
  return `${base}${pathWithQuery}`;
}

async function forward(
  pathWithQuery: string,
  res: Response,
  next: NextFunction
): Promise<void> {
  let url: string;
  try {
    url = upstreamUrl(pathWithQuery);
  } catch (e) {
    next(e);
    return;
  }
  try {
    const r = await fetch(url, {
      headers: { Accept: "application/json" },
    });
    const body = await r.text();
    const ct = r.headers.get("content-type") ?? "application/json";
    res.status(r.status).type(ct).send(body);
  } catch {
    next(new AppError(502, "TibiaWiki API unreachable"));
  }
}

function querySuffix(req: Request): string {
  const i = req.url.indexOf("?");
  return i === -1 ? "" : req.url.slice(i);
}

function mountListDetail(
  localSegment: string,
  upstreamApiPrefix: string
): void {
  tibiawikiRoutes.get(`/${localSegment}`, (req, res, next) => {
    void forward(`${upstreamApiPrefix}${querySuffix(req)}`, res, next);
  });
  tibiawikiRoutes.get(`/${localSegment}/:name`, (req, res, next) => {
    const raw = req.params.name;
    const segment = encodeURIComponent(raw);
    void forward(
      `${upstreamApiPrefix}/${segment}${querySuffix(req)}`,
      res,
      next
    );
  });
}

mountListDetail("creatures", "/api/creatures");
mountListDetail("items", "/api/items");
mountListDetail("huntingplaces", "/api/huntingplaces");
mountListDetail("locations", "/api/locations");
