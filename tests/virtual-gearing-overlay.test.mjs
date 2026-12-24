import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import ts from 'typescript';
const main=await readFile(new URL('../src/main.ts',import.meta.url),'utf8');
const game=await readFile(new URL('../cycle-quest/game.js',import.meta.url),'utf8');
