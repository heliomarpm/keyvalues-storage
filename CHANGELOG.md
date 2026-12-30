# 📑 Changelog

Todas as alterações notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado no [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/) e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).


# [2.0.0](https://github.com/heliomarpm/keyvalues-storage/compare/v1.3.0...v2.0.0) (2026-12-30)


* feat(core)!: adopt v2.0 API contract per ADR-001 ([ca2a00b](https://github.com/heliomarpm/keyvalues-storage/commit/ca2a00bbe36a8f242cf4cd5ab6c70db8cf297fa6))


### Bug Fixes

* **core:** fix resetOptions, unset safety and serialize async writes ([380335c](https://github.com/heliomarpm/keyvalues-storage/commit/380335ce0440ba6a07699de73a956bae30355cbf))


### Features

* **core:** introduce StorageEngine contract and FileStorageEngine ([98a5c42](https://github.com/heliomarpm/keyvalues-storage/commit/98a5c428801fc7fd2d142d5b1c56d44152a43a43))
* **engines:** add SQLiteStorageEngine, RedisStorageEngine and multi-entrypoint exports ([b689cd9](https://github.com/heliomarpm/keyvalues-storage/commit/b689cd977549d8db61301232bddc63bea9ca83fc))
* **engines:** decouple KeyValuesBase and add MemoryStorageEngine with contract tests ([d43edbf](https://github.com/heliomarpm/keyvalues-storage/commit/d43edbfa98cabec329cf8ab9114ad362bd23ed5d))
* **web:** add IndexedDBStorageEngine, WebStorageEngine and browser entrypoint ([42424e9](https://github.com/heliomarpm/keyvalues-storage/commit/42424e9de15915b081dc6647365415522d0eecbd))


### BREAKING CHANGES

* get(keyPath)/getSync(keyPath) now return T | undefined
and get() propagates original errors without wrapping.

# [1.3.0](https://github.com/heliomarpm/keyvalues-storage/compare/v1.2.1...v1.3.0) (2025-07-02)


### Features

* **core:** ✨ implement key-value storage system with JSON file support ([bd502c2](https://github.com/heliomarpm/keyvalues-storage/commit/bd502c2376c012b024ecf594b0534fe220129c75))

## [1.2.1](https://github.com/heliomarpm/keyvalues-storage/compare/v1.2.0...v1.2.1) (2025-06-23)


### Bug Fixes

* **ci:** 🐛 corrigir a geração do relatório de cobertura ([fbbd65f](https://github.com/heliomarpm/keyvalues-storage/commit/fbbd65ff83d4162285ba2bcad271b88cc4343dee))

# [1.2.0](https://github.com/heliomarpm/keyvalues-storage/compare/v1.1.2...v1.2.0) (2025-06-23)


### Features

* **JsonFileHelper:** ✨ adicionar construtor para opções de instância ([acb9422](https://github.com/heliomarpm/keyvalues-storage/commit/acb94229723e41ae6c4f3924592c6fea96f1e230))
* **types:** ✨ ajustar formatação e comentários em tipos ([ec1e528](https://github.com/heliomarpm/keyvalues-storage/commit/ec1e528b2e0c15529b489e2ba172e086ad52f3a6))
