/* The 1,000 loot items: [slot, rarity (0 Rare, 1 Epic, 2 Legendary), bonuses]. The number at the end of a
 * line is the item's id, and riders' saves hold those ids: edit an item in place and add new ones at the
 * end, but never reorder or remove one. What each bonus does is in ride-loot.js. First written by
 * scripts/make-loot.mjs. */
globalThis.RIDE_LOOT_ITEMS = [
  ['frame', 0, {ambush: 3, dr: 2}], // 1
  ['wheels', 0, {opener: 14, dmg: 4}], // 2
  ['saddle', 0, {ice: 6, stamregen: 7}], // 3
  ['tires', 0, {dodge: 3, healing: 8}], // 4
  ['handlebars', 0, {climb: 9, ice: 4}], // 5
  ['helmet', 0, {lure: 22, boss: 5}], // 6
  ['gloves', 0, {bleed: 10, coins: 9}], // 7
  ['tunic', 0, {hp: 9, ward: 3}], // 8
  ['shoes', 0, {freeze: 2.4, critdmg: 11}], // 9
  ['socks', 0, {healing: 12, crit: 3}], // 10
  ['frame', 0, {xp: 5}], // 11
  ['wheels', 0, {hp: 9}], // 12
  ['saddle', 0, {tempo: 9}], // 13
  ['tires', 0, {climb: 12}], // 14
  ['handlebars', 0, {critdmg: 18}], // 15
  ['helmet', 0, {xp: 5}], // 16
  ['gloves', 0, {burn: 7}], // 17
  ['tunic', 0, {shield: 6}], // 18
  ['shoes', 0, {thorns: 1.3}], // 19
  ['socks', 0, {shield: 9}], // 20
  ['frame', 0, {jobs: 7}], // 21
  ['wheels', 0, {ward: 5}], // 22
  ['saddle', 0, {ambush: 3}], // 23
  ['tires', 0, {climb: 8}], // 24
  ['handlebars', 0, {critdmg: 19}], // 25
  ['helmet', 0, {wind: 20}], // 26
  ['gloves', 0, {bleed: 11}], // 27
  ['tunic', 0, {tempo: 7}], // 28
  ['shoes', 0, {ambush: 4}], // 29
  ['socks', 0, {regen: 0.9}], // 30
  ['frame', 0, {hp: 6}], // 31
  ['wheels', 0, {boss: 7}], // 32
  ['saddle', 0, {tempo: 7}], // 33
  ['tires', 0, {critdmg: 20}], // 34
  ['handlebars', 0, {crit: 5}], // 35
  ['helmet', 0, {boss: 7}], // 36
  ['gloves', 0, {bleed: 12}], // 37
  ['tunic', 0, {hp: 8}], // 38
  ['shoes', 0, {dodge: 3}], // 39
  ['socks', 0, {friend: 22}], // 40
  ['frame', 0, {stamregen: 15, bleed: 10}], // 41
  ['wheels', 0, {dmg: 6, burn: 4}], // 42
  ['saddle', 0, {regen: 0.8, crit: 3}], // 43
  ['tires', 0, {dodge: 5, gentle: 8}], // 44
  ['handlebars', 0, {crit: 5, coins: 8}], // 45
  ['helmet', 0, {lure: 30, dmg: 3}], // 46
  ['gloves', 0, {shock: 1.9, gentle: 10}], // 47
  ['tunic', 0, {climb: 14, boss: 5}], // 48
  ['shoes', 0, {freeze: 1.7, tempo: 6}], // 49
  ['socks', 0, {coins: 9, healing: 8}], // 50
  ['frame', 0, {dr: 4}], // 51
  ['wheels', 0, {crit: 4}], // 52
  ['saddle', 0, {berserk: 14}], // 53
  ['tires', 0, {poison: 6}], // 54
  ['handlebars', 0, {crit: 4}], // 55
  ['helmet', 0, {thorns: 1.5}], // 56
  ['gloves', 0, {dodge: 5}], // 57
  ['tunic', 0, {climb: 8}], // 58
  ['shoes', 0, {hp: 8}], // 59
  ['socks', 0, {stamregen: 18}], // 60
  ['frame', 0, {meter: 13}], // 61
  ['wheels', 0, {execute: 15}], // 62
  ['saddle', 0, {stam: 8}], // 63
  ['tires', 0, {climb: 14}], // 64
  ['handlebars', 0, {stam: 9}], // 65
  ['helmet', 0, {bleed: 8}], // 66
  ['gloves', 0, {berserk: 14}], // 67
  ['tunic', 0, {steal: 1.4}], // 68
  ['shoes', 0, {find: 8}], // 69
  ['socks', 0, {coins: 11}], // 70
  ['frame', 0, {execute: 15}], // 71
  ['wheels', 0, {steal: 1}], // 72
  ['saddle', 0, {tempo: 8}], // 73
  ['tires', 0, {hp: 7}], // 74
  ['handlebars', 0, {stagger: 7}], // 75
  ['helmet', 0, {ward: 4}], // 76
  ['gloves', 0, {wind: 25}], // 77
  ['tunic', 0, {meter: 8}], // 78
  ['shoes', 0, {jobs: 5}], // 79
  ['socks', 0, {stam: 6}], // 80
  ['frame', 0, {hp: 6, regen: 0.4}], // 81
  ['wheels', 0, {weaken: 15, meter: 6}], // 82
  ['saddle', 0, {regen: 0.9, stam: 4}], // 83
  ['tires', 0, {shock: 1.2, dr: 3}], // 84
  ['handlebars', 0, {jobs: 6, coins: 8}], // 85
  ['helmet', 0, {xp: 4, combo: 1}], // 86
  ['gloves', 0, {friend: 25, ambush: 3}], // 87
  ['tunic', 0, {find: 8, lastdr: 9}], // 88
  ['shoes', 0, {xp: 4, stagger: 6}], // 89
  ['socks', 0, {gentle: 11, ice: 5}], // 90
  ['frame', 0, {wind: 25}], // 91
  ['wheels', 0, {execute: 13}], // 92
  ['saddle', 0, {coins: 9}], // 93
  ['tires', 0, {wind: 18}], // 94
  ['handlebars', 0, {hp: 7}], // 95
  ['helmet', 0, {meter: 9}], // 96
  ['gloves', 0, {gentle: 11}], // 97
  ['tunic', 0, {stagger: 7}], // 98
  ['shoes', 0, {freeze: 1.5}], // 99
  ['socks', 0, {coins: 13}], // 100
  ['frame', 0, {wind: 17}], // 101
  ['wheels', 0, {tempo: 6}], // 102
  ['saddle', 0, {ward: 3}], // 103
  ['tires', 0, {ice: 7}], // 104
  ['handlebars', 0, {jobs: 8}], // 105
  ['helmet', 0, {meter: 13}], // 106
  ['gloves', 0, {shield: 8}], // 107
  ['tunic', 0, {climb: 11}], // 108
  ['shoes', 0, {sprint: 13}], // 109
  ['socks', 0, {weaken: 12}], // 110
  ['frame', 0, {wind: 18}], // 111
  ['wheels', 0, {combo: 1.8}], // 112
  ['saddle', 0, {stam: 9}], // 113
  ['tires', 0, {meter: 9}], // 114
  ['handlebars', 0, {stagger: 8}], // 115
  ['helmet', 0, {lastdr: 14}], // 116
  ['gloves', 0, {poison: 6}], // 117
  ['tunic', 0, {steal: 1.1}], // 118
  ['shoes', 0, {xp: 5}], // 119
  ['socks', 0, {healing: 11}], // 120
  ['frame', 0, {wind: 24, ward: 2}], // 121
  ['wheels', 0, {bleed: 13, poison: 4}], // 122
  ['saddle', 0, {burn: 8, gentle: 10}], // 123
  ['tires', 0, {climb: 13, critdmg: 17}], // 124
  ['handlebars', 0, {crit: 5, combo: 1.3}], // 125
  ['helmet', 0, {xp: 5, shield: 6}], // 126
  ['gloves', 0, {stagger: 9, climb: 9}], // 127
  ['tunic', 0, {steal: 1.3, hp: 5}], // 128
  ['shoes', 0, {dodge: 4, doom: 4}], // 129
  ['socks', 0, {shock: 1.4, gentle: 8}], // 130
  ['frame', 0, {shield: 10}], // 131
  ['wheels', 0, {opener: 17}], // 132
  ['saddle', 0, {ward: 4}], // 133
  ['tires', 0, {ice: 8}], // 134
  ['handlebars', 0, {bleed: 10}], // 135
  ['helmet', 0, {find: 6}], // 136
  ['gloves', 0, {lastdr: 13}], // 137
  ['tunic', 0, {hp: 6}], // 138
  ['shoes', 0, {hp: 9}], // 139
  ['socks', 0, {healing: 10}], // 140
  ['frame', 0, {hp: 8}], // 141
  ['wheels', 0, {combo: 1}], // 142
  ['saddle', 0, {tempo: 6}], // 143
  ['tires', 0, {climb: 13}], // 144
  ['handlebars', 0, {crit: 3}], // 145
  ['helmet', 0, {find: 7}], // 146
  ['gloves', 0, {regen: 0.9}], // 147
  ['tunic', 0, {shield: 10}], // 148
  ['shoes', 0, {climb: 11}], // 149
  ['socks', 0, {stamregen: 11}], // 150
  ['frame', 0, {stagger: 7}], // 151
  ['wheels', 0, {combo: 1.2}], // 152
  ['saddle', 0, {lure: 22}], // 153
  ['tires', 0, {ice: 6}], // 154
  ['handlebars', 0, {ice: 6}], // 155
  ['helmet', 0, {xp: 3}], // 156
  ['gloves', 0, {combo: 1.3}], // 157
  ['tunic', 0, {shield: 7}], // 158
  ['shoes', 0, {dodge: 5}], // 159
  ['socks', 0, {weaken: 11}], // 160
  ['frame', 0, {wind: 19, dr: 2}], // 161
  ['wheels', 0, {boss: 8, stamregen: 8}], // 162
  ['saddle', 0, {coins: 8, ice: 5}], // 163
  ['tires', 0, {thorns: 1.3, healing: 9}], // 164
  ['handlebars', 0, {weaken: 15, dmg: 4}], // 165
  ['helmet', 0, {xp: 5, healing: 8}], // 166
  ['gloves', 0, {shield: 7, gentle: 8}], // 167
  ['tunic', 0, {boss: 9, ice: 5}], // 168
  ['shoes', 0, {doom: 6, climb: 8}], // 169
  ['socks', 0, {regen: 0.8, tempo: 7}], // 170
  ['frame', 0, {crit: 3}], // 171
  ['wheels', 0, {poison: 8}], // 172
  ['saddle', 0, {stamregen: 18}], // 173
  ['tires', 0, {thorns: 1.9}], // 174
  ['handlebars', 0, {jobs: 5}], // 175
  ['helmet', 0, {healing: 14}], // 176
  ['gloves', 0, {shock: 1.7}], // 177
  ['tunic', 0, {steal: 1.3}], // 178
  ['shoes', 0, {jobs: 7}], // 179
  ['socks', 0, {stagger: 8}], // 180
  ['frame', 0, {lastdr: 13}], // 181
  ['wheels', 0, {regen: 0.7}], // 182
  ['saddle', 0, {ward: 5}], // 183
  ['tires', 0, {boss: 9}], // 184
  ['handlebars', 0, {lure: 21}], // 185
  ['helmet', 0, {find: 8}], // 186
  ['gloves', 0, {ward: 5}], // 187
  ['tunic', 0, {thorns: 1.3}], // 188
  ['shoes', 0, {doom: 8}], // 189
  ['socks', 0, {gentle: 14}], // 190
  ['frame', 0, {wind: 23}], // 191
  ['wheels', 0, {gentle: 13}], // 192
  ['saddle', 0, {thorns: 1.7}], // 193
  ['tires', 0, {thorns: 1.1}], // 194
  ['handlebars', 0, {climb: 11}], // 195
  ['helmet', 0, {stamregen: 11}], // 196
  ['gloves', 0, {hp: 8}], // 197
  ['tunic', 0, {coins: 10}], // 198
  ['shoes', 0, {shield: 7}], // 199
  ['socks', 0, {ambush: 5}], // 200
  ['frame', 0, {dmg: 7, wind: 14}], // 201
  ['wheels', 0, {shield: 9, combo: 1.4}], // 202
  ['saddle', 0, {tempo: 10, opener: 10}], // 203
  ['tires', 0, {ice: 7, ward: 3}], // 204
  ['handlebars', 0, {ambush: 4, regen: 0.6}], // 205
  ['helmet', 0, {lure: 29, opener: 9}], // 206
  ['gloves', 0, {poison: 6, coins: 9}], // 207
  ['tunic', 0, {shield: 8, friend: 16}], // 208
  ['shoes', 0, {steal: 1.3, berserk: 13}], // 209
  ['socks', 0, {stamregen: 17, freeze: 1.3}], // 210
  ['frame', 0, {shield: 9}], // 211
  ['wheels', 0, {dmg: 8}], // 212
  ['saddle', 0, {hp: 8}], // 213
  ['tires', 0, {hp: 5}], // 214
  ['handlebars', 0, {jobs: 6}], // 215
  ['helmet', 0, {xp: 4}], // 216
  ['gloves', 0, {freeze: 2.1}], // 217
  ['tunic', 0, {steal: 1}], // 218
  ['shoes', 0, {dodge: 6}], // 219
  ['socks', 0, {burn: 6}], // 220
  ['frame', 0, {wind: 22}], // 221
  ['wheels', 0, {freeze: 1.6}], // 222
  ['saddle', 0, {thorns: 1.3}], // 223
  ['tires', 0, {xp: 4}], // 224
  ['handlebars', 0, {jobs: 7}], // 225
  ['helmet', 0, {meter: 12}], // 226
  ['gloves', 0, {bleed: 8}], // 227
  ['tunic', 0, {ambush: 3}], // 228
  ['shoes', 0, {sprint: 10}], // 229
  ['socks', 0, {climb: 10}], // 230
  ['frame', 0, {execute: 16}], // 231
  ['wheels', 0, {weaken: 16}], // 232
  ['saddle', 0, {poison: 7}], // 233
  ['tires', 0, {stamregen: 12}], // 234
  ['handlebars', 0, {bleed: 14}], // 235
  ['helmet', 0, {execute: 16}], // 236
  ['gloves', 0, {burn: 8}], // 237
  ['tunic', 0, {wind: 21}], // 238
  ['shoes', 0, {opener: 10}], // 239
  ['socks', 0, {gentle: 11}], // 240
  ['frame', 0, {shield: 8, crit: 2}], // 241
  ['wheels', 0, {dmg: 4, meter: 10}], // 242
  ['saddle', 0, {dr: 4, poison: 4}], // 243
  ['tires', 0, {burn: 9, xp: 3}], // 244
  ['handlebars', 0, {jobs: 6, critdmg: 19}], // 245
  ['helmet', 0, {xp: 5, opener: 10}], // 246
  ['gloves', 0, {ice: 6, sprint: 10}], // 247
  ['tunic', 0, {wind: 19, find: 4}], // 248
  ['shoes', 0, {berserk: 18, burn: 6}], // 249
  ['socks', 0, {stamregen: 11, doom: 5}], // 250
  ['frame', 0, {hp: 7}], // 251
  ['wheels', 0, {opener: 16}], // 252
  ['saddle', 0, {stam: 7}], // 253
  ['tires', 0, {dr: 3}], // 254
  ['handlebars', 0, {berserk: 18}], // 255
  ['helmet', 0, {coins: 9}], // 256
  ['gloves', 0, {ice: 6}], // 257
  ['tunic', 0, {dr: 3}], // 258
  ['shoes', 0, {dodge: 4}], // 259
  ['socks', 0, {regen: 1}], // 260
  ['frame', 0, {lastdr: 12}], // 261
  ['wheels', 0, {boss: 9}], // 262
  ['saddle', 0, {stamregen: 15}], // 263
  ['tires', 0, {ice: 5}], // 264
  ['handlebars', 0, {lastdr: 11}], // 265
  ['helmet', 0, {execute: 12}], // 266
  ['gloves', 0, {ice: 7}], // 267
  ['tunic', 0, {critdmg: 27}], // 268
  ['shoes', 0, {freeze: 1.6}], // 269
  ['socks', 0, {execute: 14}], // 270
  ['frame', 0, {shield: 7}], // 271
  ['wheels', 0, {stamregen: 12}], // 272
  ['saddle', 0, {dodge: 4}], // 273
  ['tires', 0, {stagger: 7}], // 274
  ['handlebars', 0, {stagger: 10}], // 275
  ['helmet', 0, {healing: 12}], // 276
  ['gloves', 0, {lure: 20}], // 277
  ['tunic', 0, {steal: 1.2}], // 278
  ['shoes', 0, {opener: 18}], // 279
  ['socks', 0, {dr: 3}], // 280
  ['frame', 0, {shield: 6, climb: 9}], // 281
  ['wheels', 0, {meter: 10, shield: 5}], // 282
  ['saddle', 0, {stamregen: 16, freeze: 1.3}], // 283
  ['tires', 0, {climb: 12, stagger: 7}], // 284
  ['handlebars', 0, {lastdr: 9, stam: 6}], // 285
  ['helmet', 0, {xp: 4, opener: 10}], // 286
  ['gloves', 0, {opener: 17, execute: 9}], // 287
  ['tunic', 0, {steal: 1.1, combo: 1}], // 288
  ['shoes', 0, {freeze: 1.8, wind: 12}], // 289
  ['socks', 0, {dodge: 4, lure: 17}], // 290
  ['frame', 0, {stamregen: 13}], // 291
  ['wheels', 0, {boss: 5}], // 292
  ['saddle', 0, {lure: 21}], // 293
  ['tires', 0, {shield: 7}], // 294
  ['handlebars', 0, {critdmg: 21}], // 295
  ['helmet', 0, {healing: 13}], // 296
  ['gloves', 0, {regen: 0.5}], // 297
  ['tunic', 0, {shield: 8}], // 298
  ['shoes', 0, {combo: 1.6}], // 299
  ['socks', 0, {hp: 6}], // 300
  ['frame', 0, {critdmg: 18}], // 301
  ['wheels', 0, {combo: 1.4}], // 302
  ['saddle', 0, {crit: 3}], // 303
  ['tires', 0, {dodge: 4}], // 304
  ['handlebars', 0, {bleed: 8}], // 305
  ['helmet', 0, {healing: 10}], // 306
  ['gloves', 0, {ice: 8}], // 307
  ['tunic', 0, {jobs: 8}], // 308
  ['shoes', 0, {combo: 1.1}], // 309
  ['socks', 0, {xp: 5}], // 310
  ['frame', 0, {lastdr: 10}], // 311
  ['wheels', 0, {boss: 6}], // 312
  ['saddle', 0, {steal: 1.1}], // 313
  ['tires', 0, {combo: 1}], // 314
  ['handlebars', 0, {combo: 1.4}], // 315
  ['helmet', 0, {lure: 22}], // 316
  ['gloves', 0, {bleed: 9}], // 317
  ['tunic', 0, {ambush: 4}], // 318
  ['shoes', 0, {critdmg: 23}], // 319
  ['socks', 0, {ward: 5}], // 320
  ['frame', 0, {shield: 7, lure: 20}], // 321
  ['wheels', 0, {combo: 1.4, lastdr: 8}], // 322
  ['saddle', 0, {climb: 12, gentle: 10}], // 323
  ['tires', 0, {dr: 3, climb: 6}], // 324
  ['handlebars', 0, {tempo: 10, regen: 0.4}], // 325
  ['helmet', 0, {ambush: 5, stamregen: 12}], // 326
  ['gloves', 0, {poison: 5, hp: 5}], // 327
  ['tunic', 0, {friend: 27, xp: 3}], // 328
  ['shoes', 0, {dodge: 6, gentle: 10}], // 329
  ['socks', 0, {regen: 0.7, shock: 1}], // 330
  ['frame', 0, {opener: 15}], // 331
  ['wheels', 0, {combo: 1.7}], // 332
  ['saddle', 0, {dr: 4}], // 333
  ['tires', 0, {thorns: 1.5}], // 334
  ['handlebars', 0, {ward: 5}], // 335
  ['helmet', 0, {doom: 5}], // 336
  ['gloves', 0, {stam: 9}], // 337
  ['tunic', 0, {climb: 13}], // 338
  ['shoes', 0, {poison: 9}], // 339
  ['socks', 0, {stamregen: 12}], // 340
  ['frame', 0, {meter: 11}], // 341
  ['wheels', 0, {combo: 1.3}], // 342
  ['saddle', 0, {stamregen: 16}], // 343
  ['tires', 0, {dodge: 5}], // 344
  ['handlebars', 0, {regen: 0.8}], // 345
  ['helmet', 0, {tempo: 6}], // 346
  ['gloves', 0, {bleed: 14}], // 347
  ['tunic', 0, {thorns: 1.1}], // 348
  ['shoes', 0, {ambush: 3}], // 349
  ['socks', 0, {stamregen: 15}], // 350
  ['frame', 0, {weaken: 12}], // 351
  ['wheels', 0, {opener: 12}], // 352
  ['saddle', 0, {bleed: 12}], // 353
  ['tires', 0, {climb: 10}], // 354
  ['handlebars', 0, {dr: 5}], // 355
  ['helmet', 0, {ice: 7}], // 356
  ['gloves', 0, {berserk: 20}], // 357
  ['tunic', 0, {climb: 14}], // 358
  ['shoes', 0, {dr: 4}], // 359
  ['socks', 0, {poison: 6}], // 360
  ['frame', 0, {doom: 7, boss: 5}], // 361
  ['wheels', 0, {meter: 9, ward: 3}], // 362
  ['saddle', 0, {crit: 4, jobs: 5}], // 363
  ['tires', 0, {dr: 4, berserk: 9}], // 364
  ['handlebars', 0, {opener: 11, burn: 6}], // 365
  ['helmet', 0, {lure: 23, find: 5}], // 366
  ['gloves', 0, {combo: 2, gentle: 10}], // 367
  ['tunic', 0, {shield: 10, dr: 3}], // 368
  ['shoes', 0, {bleed: 8, sprint: 11}], // 369
  ['socks', 0, {coins: 12, ward: 3}], // 370
  ['frame', 0, {stagger: 6}], // 371
  ['wheels', 0, {weaken: 12}], // 372
  ['saddle', 0, {boss: 8}], // 373
  ['tires', 0, {freeze: 2.3}], // 374
  ['handlebars', 0, {ambush: 4}], // 375
  ['helmet', 0, {lure: 27}], // 376
  ['gloves', 0, {shock: 1}], // 377
  ['tunic', 0, {steal: 1.5}], // 378
  ['shoes', 0, {friend: 25}], // 379
  ['socks', 0, {weaken: 14}], // 380
  ['frame', 0, {stamregen: 12}], // 381
  ['wheels', 0, {burn: 8}], // 382
  ['saddle', 0, {regen: 0.6}], // 383
  ['tires', 0, {weaken: 15}], // 384
  ['handlebars', 0, {freeze: 2.3}], // 385
  ['helmet', 0, {lure: 24}], // 386
  ['gloves', 0, {poison: 8}], // 387
  ['tunic', 0, {tempo: 9}], // 388
  ['shoes', 0, {sprint: 11}], // 389
  ['socks', 0, {freeze: 1.9}], // 390
  ['frame', 0, {crit: 5}], // 391
  ['wheels', 0, {opener: 15}], // 392
  ['saddle', 0, {berserk: 15}], // 393
  ['tires', 0, {dodge: 6}], // 394
  ['handlebars', 0, {tempo: 7}], // 395
  ['helmet', 0, {execute: 14}], // 396
  ['gloves', 0, {burn: 5}], // 397
  ['tunic', 0, {thorns: 1.2}], // 398
  ['shoes', 0, {meter: 9}], // 399
  ['socks', 0, {climb: 9}], // 400
  ['frame', 0, {dmg: 6, lastdr: 9}], // 401
  ['wheels', 0, {freeze: 2.5, dodge: 4}], // 402
  ['saddle', 0, {boss: 6, find: 6}], // 403
  ['tires', 0, {dodge: 5, dr: 3}], // 404
  ['handlebars', 0, {critdmg: 26, berserk: 14}], // 405
  ['helmet', 0, {crit: 3, find: 4}], // 406
  ['gloves', 0, {shock: 1.8, execute: 7}], // 407
  ['tunic', 0, {shield: 6, stagger: 7}], // 408
  ['shoes', 0, {dodge: 3, sprint: 11}], // 409
  ['socks', 0, {stamregen: 12, opener: 10}], // 410
  ['frame', 0, {lastdr: 14}], // 411
  ['wheels', 0, {climb: 8}], // 412
  ['saddle', 0, {meter: 12}], // 413
  ['tires', 0, {stam: 8}], // 414
  ['handlebars', 0, {bleed: 9}], // 415
  ['helmet', 0, {combo: 1.2}], // 416
  ['gloves', 0, {weaken: 15}], // 417
  ['tunic', 0, {meter: 10}], // 418
  ['shoes', 0, {regen: 0.6}], // 419
  ['socks', 0, {tempo: 7}], // 420
  ['frame', 0, {regen: 0.8}], // 421
  ['wheels', 0, {lure: 25}], // 422
  ['saddle', 0, {regen: 1}], // 423
  ['tires', 0, {ward: 4}], // 424
  ['handlebars', 0, {lure: 20}], // 425
  ['helmet', 0, {burn: 7}], // 426
  ['gloves', 0, {ambush: 4}], // 427
  ['tunic', 0, {critdmg: 25}], // 428
  ['shoes', 0, {stamregen: 15}], // 429
  ['socks', 0, {freeze: 2}], // 430
  ['frame', 0, {ward: 3}], // 431
  ['wheels', 0, {dmg: 5}], // 432
  ['saddle', 0, {stam: 10}], // 433
  ['tires', 0, {lure: 26}], // 434
  ['handlebars', 0, {coins: 12}], // 435
  ['helmet', 0, {meter: 10}], // 436
  ['gloves', 0, {shock: 1.8}], // 437
  ['tunic', 0, {regen: 1}], // 438
  ['shoes', 0, {gentle: 13}], // 439
  ['socks', 0, {bleed: 12}], // 440
  ['frame', 0, {shield: 9, jobs: 5}], // 441
  ['wheels', 0, {tempo: 8, stamregen: 11}], // 442
  ['saddle', 0, {stam: 8, shield: 6}], // 443
  ['tires', 0, {thorns: 1.7, freeze: 1.6}], // 444
  ['handlebars', 0, {meter: 14, thorns: 0.9}], // 445
  ['helmet', 0, {freeze: 2.2, gentle: 10}], // 446
  ['gloves', 0, {ice: 5, ambush: 3}], // 447
  ['tunic', 0, {stamregen: 15, jobs: 4}], // 448
  ['shoes', 0, {dodge: 6, gentle: 8}], // 449
  ['socks', 0, {friend: 26, find: 5}], // 450
  ['frame', 0, {ambush: 3}], // 451
  ['wheels', 0, {dmg: 7}], // 452
  ['saddle', 0, {dmg: 4}], // 453
  ['tires', 0, {shield: 6}], // 454
  ['handlebars', 0, {healing: 12}], // 455
  ['helmet', 0, {find: 5}], // 456
  ['gloves', 0, {xp: 4}], // 457
  ['tunic', 0, {thorns: 1.9}], // 458
  ['shoes', 0, {doom: 7}], // 459
  ['socks', 0, {critdmg: 16}], // 460
  ['frame', 0, {xp: 4}], // 461
  ['wheels', 0, {boss: 8}], // 462
  ['saddle', 0, {xp: 3}], // 463
  ['tires', 0, {hp: 9}], // 464
  ['handlebars', 0, {critdmg: 23}], // 465
  ['helmet', 0, {hp: 6}], // 466
  ['gloves', 0, {thorns: 1.7}], // 467
  ['tunic', 0, {shock: 1.3}], // 468
  ['shoes', 0, {wind: 19}], // 469
  ['socks', 0, {steal: 1.2}], // 470
  ['frame', 0, {stagger: 9}], // 471
  ['wheels', 0, {opener: 13}], // 472
  ['saddle', 0, {boss: 7}], // 473
  ['tires', 0, {dodge: 3}], // 474
  ['handlebars', 0, {thorns: 1}], // 475
  ['helmet', 0, {boss: 8}], // 476
  ['gloves', 0, {poison: 7}], // 477
  ['tunic', 0, {critdmg: 22}], // 478
  ['shoes', 0, {sprint: 15}], // 479
  ['socks', 0, {opener: 13}], // 480
  ['frame', 0, {wind: 16, stam: 6}], // 481
  ['wheels', 0, {opener: 11, weaken: 10}], // 482
  ['saddle', 0, {tempo: 7, ward: 3}], // 483
  ['tires', 0, {ice: 7, steal: 0.8}], // 484
  ['handlebars', 0, {xp: 5, shield: 5}], // 485
  ['helmet', 0, {climb: 13, critdmg: 19}], // 486
  ['gloves', 0, {poison: 7, regen: 0.7}], // 487
  ['tunic', 0, {tempo: 7, coins: 6}], // 488
  ['shoes', 0, {meter: 13, stamregen: 11}], // 489
  ['socks', 0, {regen: 0.8, dr: 2}], // 490
  ['frame', 0, {stamregen: 14}], // 491
  ['wheels', 0, {weaken: 13}], // 492
  ['saddle', 0, {doom: 7}], // 493
  ['tires', 0, {dr: 5}], // 494
  ['handlebars', 0, {stagger: 9}], // 495
  ['helmet', 0, {friend: 26}], // 496
  ['gloves', 0, {shock: 1.2}], // 497
  ['tunic', 0, {climb: 12}], // 498
  ['shoes', 0, {sprint: 16}], // 499
  ['socks', 0, {stamregen: 16}], // 500
  ['frame', 1, {doom: 19, dr: -8}], // 501
  ['wheels', 1, {dr: 11, dmg: -15}], // 502
  ['saddle', 1, {berserk: 41, hp: -13}], // 503
  ['tires', 1, {sprint: 34, healing: -12}], // 504
  ['handlebars', 1, {shield: 20, healing: -9}], // 505
  ['helmet', 1, {burn: 18, healing: -11}], // 506
  ['gloves', 1, {shield: 21, healing: -11}], // 507
  ['tunic', 1, {dr: 9, dmg: -11}], // 508
  ['shoes', 1, {boss: 22, dr: -14}], // 509
  ['socks', 1, {berserk: 42, healing: -13}], // 510
  ['frame', 1, {lure: 52, ward: 4}], // 511
  ['wheels', 1, {dmg: 10, hp: 10}], // 512
  ['saddle', 1, {dr: 7, stamregen: 22}], // 513
  ['tires', 1, {opener: 22, dmg: 9}], // 514
  ['handlebars', 1, {gentle: 24, shield: 9}], // 515
  ['helmet', 1, {dr: 7, regen: 1.2}], // 516
  ['gloves', 1, {shock: 3, coins: 15}], // 517
  ['tunic', 1, {dmg: 9, shock: 2.7}], // 518
  ['shoes', 1, {berserk: 32, weaken: 14}], // 519
  ['socks', 1, {regen: 1.6, find: 7}], // 520
  ['frame', 1, {lastdr: 21, dodge: 5}], // 521
  ['wheels', 1, {burn: 11, sprint: 14}], // 522
  ['saddle', 1, {stam: 17, doom: 7}], // 523
  ['tires', 1, {climb: 17, ambush: 7}], // 524
  ['handlebars', 1, {crit: 6, steal: 1.6}], // 525
  ['helmet', 1, {combo: 3.1, find: 8}], // 526
  ['gloves', 1, {stamregen: 29, gentle: 16}], // 527
  ['tunic', 1, {steal: 2.8, poison: 9}], // 528
  ['shoes', 1, {ambush: 7, freeze: 2.6}], // 529
  ['socks', 1, {regen: 1.5, sprint: 13}], // 530
  ['frame', 1, {execute: 21, shock: 2.7}], // 531
  ['wheels', 1, {execute: 21, lure: 41}], // 532
  ['saddle', 1, {gentle: 25, combo: 2.2}], // 533
  ['tires', 1, {critdmg: 41, gentle: 21}], // 534
  ['handlebars', 1, {jobs: 14, execute: 22}], // 535
  ['helmet', 1, {lure: 56, jobs: 8}], // 536
  ['gloves', 1, {weaken: 22, stamregen: 15}], // 537
  ['tunic', 1, {climb: 20, sprint: 16}], // 538
  ['shoes', 1, {freeze: 3.3, dmg: 7}], // 539
  ['socks', 1, {gentle: 23, dmg: 8}], // 540
  ['frame', 1, {ambush: 9, dr: 5}], // 541
  ['wheels', 1, {execute: 32, lure: 35}], // 542
  ['saddle', 1, {regen: 1.6, opener: 20}], // 543
  ['tires', 1, {ice: 9, gentle: 21}], // 544
  ['handlebars', 1, {stagger: 13, burn: 10}], // 545
  ['helmet', 1, {xp: 8, tempo: 10}], // 546
  ['gloves', 1, {poison: 16, steal: 2}], // 547
  ['tunic', 1, {shock: 3.8, shield: 9}], // 548
  ['shoes', 1, {dodge: 8, poison: 11}], // 549
  ['socks', 1, {gentle: 22, freeze: 2.7}], // 550
  ['frame', 1, {opener: 22, xp: 5}], // 551
  ['wheels', 1, {dmg: 14, xp: 4}], // 552
  ['saddle', 1, {tempo: 13, regen: 1}], // 553
  ['tires', 1, {climb: 23, poison: 7}], // 554
  ['handlebars', 1, {bleed: 24, meter: 14}], // 555
  ['helmet', 1, {lure: 42, shield: 11}], // 556
  ['gloves', 1, {burn: 15, meter: 15}], // 557
  ['tunic', 1, {gentle: 26, dr: 6}], // 558
  ['shoes', 1, {dr: 8, find: 7}], // 559
  ['socks', 1, {regen: 1.6, healing: 14}], // 560
  ['frame', 1, {doom: 17, dr: -13}], // 561
  ['wheels', 1, {doom: 18, dr: -12}], // 562
  ['saddle', 1, {doom: 19, dr: -14}], // 563
  ['tires', 1, {shield: 24, healing: -10}], // 564
  ['handlebars', 1, {doom: 15, healing: -10}], // 565
  ['helmet', 1, {burn: 21, healing: -10}], // 566
  ['gloves', 1, {dmg: 15, dr: -10}], // 567
  ['tunic', 1, {shield: 24, healing: -14}], // 568
  ['shoes', 1, {boss: 15, hp: -12}], // 569
  ['socks', 1, {hp: 22, dmg: -13}], // 570
  ['frame', 1, {lastdr: 18, opener: 15}], // 571
  ['wheels', 1, {tempo: 17, crit: 6}], // 572
  ['saddle', 1, {meter: 19, xp: 5}], // 573
  ['tires', 1, {dodge: 8, lure: 32}], // 574
  ['handlebars', 1, {crit: 7, gentle: 21}], // 575
  ['helmet', 1, {find: 14, shock: 2.4}], // 576
  ['gloves', 1, {bleed: 20, xp: 5}], // 577
  ['tunic', 1, {tempo: 16, gentle: 18}], // 578
  ['shoes', 1, {dodge: 8, shock: 2}], // 579
  ['socks', 1, {ice: 13, climb: 12}], // 580
  ['frame', 1, {stam: 16, xp: 6}], // 581
  ['wheels', 1, {dmg: 11, find: 8}], // 582
  ['saddle', 1, {meter: 21, dodge: 7}], // 583
  ['tires', 1, {berserk: 26, bleed: 16}], // 584
  ['handlebars', 1, {jobs: 11, execute: 17}], // 585
  ['helmet', 1, {dmg: 13, critdmg: 32}], // 586
  ['gloves', 1, {poison: 12, freeze: 2.6}], // 587
  ['tunic', 1, {stam: 13, thorns: 2.4}], // 588
  ['shoes', 1, {ambush: 6, shock: 2.6}], // 589
  ['socks', 1, {gentle: 22, bleed: 14}], // 590
  ['frame', 1, {lastdr: 18, meter: 12}], // 591
  ['wheels', 1, {xp: 8, stamregen: 20}], // 592
  ['saddle', 1, {tempo: 13, doom: 9}], // 593
  ['tires', 1, {friend: 48, tempo: 10}], // 594
  ['handlebars', 1, {crit: 6, boss: 10}], // 595
  ['helmet', 1, {healing: 19, burn: 11}], // 596
  ['gloves', 1, {crit: 7, jobs: 9}], // 597
  ['tunic', 1, {hp: 11, meter: 16}], // 598
  ['shoes', 1, {ambush: 9, doom: 7}], // 599
  ['socks', 1, {gentle: 29, boss: 10}], // 600
  ['frame', 1, {hp: 14, healing: 14}], // 601
  ['wheels', 1, {jobs: 12, execute: 18}], // 602
  ['saddle', 1, {regen: 1.3, poison: 8}], // 603
  ['tires', 1, {ambush: 7, stam: 10}], // 604
  ['handlebars', 1, {bleed: 22, ward: 6}], // 605
  ['helmet', 1, {shield: 16, stamregen: 22}], // 606
  ['gloves', 1, {lastdr: 18, jobs: 8}], // 607
  ['tunic', 1, {thorns: 2.9, bleed: 17}], // 608
  ['shoes', 1, {wind: 42, ambush: 5}], // 609
  ['socks', 1, {gentle: 28, steal: 1.5}], // 610
  ['frame', 1, {xp: 6, combo: 2.4}], // 611
  ['wheels', 1, {shock: 3.2, thorns: 2.4}], // 612
  ['saddle', 1, {opener: 21, crit: 5}], // 613
  ['tires', 1, {ice: 12, weaken: 14}], // 614
  ['handlebars', 1, {crit: 6, steal: 1.4}], // 615
  ['helmet', 1, {find: 13, opener: 17}], // 616
  ['gloves', 1, {crit: 8, critdmg: 39}], // 617
  ['tunic', 1, {thorns: 3.9, wind: 30}], // 618
  ['shoes', 1, {stagger: 18, sprint: 14}], // 619
  ['socks', 1, {bleed: 23, jobs: 7}], // 620
  ['frame', 1, {burn: 18, healing: -9}], // 621
  ['wheels', 1, {berserk: 54, healing: -10}], // 622
  ['saddle', 1, {sprint: 32, hp: -13}], // 623
  ['tires', 1, {dr: 9, dmg: -13}], // 624
  ['handlebars', 1, {burn: 20, healing: -14}], // 625
  ['helmet', 1, {sprint: 35, hp: -8}], // 626
  ['gloves', 1, {shield: 22, healing: -13}], // 627
  ['tunic', 1, {hp: 18, dmg: -11}], // 628
  ['shoes', 1, {critdmg: 80, dr: -9}], // 629
  ['socks', 1, {doom: 18, healing: -11}], // 630
  ['frame', 1, {wind: 33, dmg: 8}], // 631
  ['wheels', 1, {shield: 14, jobs: 7}], // 632
  ['saddle', 1, {stam: 16, stagger: 11}], // 633
  ['tires', 1, {thorns: 2.8, critdmg: 32}], // 634
  ['handlebars', 1, {burn: 15, shield: 10}], // 635
  ['helmet', 1, {xp: 9, lastdr: 16}], // 636
  ['gloves', 1, {ice: 11, dr: 5}], // 637
  ['tunic', 1, {climb: 22, tempo: 13}], // 638
  ['shoes', 1, {crit: 8, critdmg: 37}], // 639
  ['socks', 1, {coins: 20, wind: 24}], // 640
  ['frame', 1, {hp: 11, opener: 20}], // 641
  ['wheels', 1, {sprint: 20, doom: 9}], // 642
  ['saddle', 1, {climb: 20, boss: 10}], // 643
  ['tires', 1, {climb: 20, lure: 29}], // 644
  ['handlebars', 1, {jobs: 11, find: 8}], // 645
  ['helmet', 1, {find: 14, critdmg: 27}], // 646
  ['gloves', 1, {freeze: 3.7, friend: 35}], // 647
  ['tunic', 1, {hp: 13, find: 9}], // 648
  ['shoes', 1, {freeze: 3.8, boss: 10}], // 649
  ['socks', 1, {hp: 13, weaken: 13}], // 650
  ['frame', 1, {friend: 45, boss: 7}], // 651
  ['wheels', 1, {combo: 2.8, tempo: 12}], // 652
  ['saddle', 1, {ward: 9, friend: 32}], // 653
  ['tires', 1, {thorns: 3.3, dr: 5}], // 654
  ['handlebars', 1, {jobs: 11, weaken: 15}], // 655
  ['helmet', 1, {find: 12, dmg: 8}], // 656
  ['gloves', 1, {poison: 15, coins: 15}], // 657
  ['tunic', 1, {stam: 15, weaken: 17}], // 658
  ['shoes', 1, {freeze: 3.4, dmg: 8}], // 659
  ['socks', 1, {coins: 22, weaken: 17}], // 660
  ['frame', 1, {wind: 35, shock: 2.5}], // 661
  ['wheels', 1, {steal: 2.4, tempo: 9}], // 662
  ['saddle', 1, {stamregen: 26, find: 9}], // 663
  ['tires', 1, {execute: 31, coins: 13}], // 664
  ['handlebars', 1, {ambush: 8, dodge: 5}], // 665
  ['helmet', 1, {lure: 49, hp: 10}], // 666
  ['gloves', 1, {critdmg: 53, lure: 31}], // 667
  ['tunic', 1, {critdmg: 38, doom: 9}], // 668
  ['shoes', 1, {ward: 8, combo: 2.1}], // 669
  ['socks', 1, {healing: 21, dr: 6}], // 670
  ['frame', 1, {hp: 16, dr: 4}], // 671
  ['wheels', 1, {execute: 21, ambush: 7}], // 672
  ['saddle', 1, {thorns: 2.8, burn: 8}], // 673
  ['tires', 1, {hp: 14, lastdr: 13}], // 674
  ['handlebars', 1, {critdmg: 60, crit: 4}], // 675
  ['helmet', 1, {find: 11, ward: 6}], // 676
  ['gloves', 1, {burn: 12, shield: 12}], // 677
  ['tunic', 1, {hp: 12, tempo: 12}], // 678
  ['shoes', 1, {doom: 11, ice: 8}], // 679
  ['socks', 1, {coins: 20, bleed: 16}], // 680
  ['frame', 1, {dr: 13, dmg: -13}], // 681
  ['wheels', 1, {burn: 20, dr: -15}], // 682
  ['saddle', 1, {critdmg: 86, dr: -14}], // 683
  ['tires', 1, {dr: 12, dmg: -10}], // 684
  ['handlebars', 1, {boss: 23, hp: -13}], // 685
  ['helmet', 1, {steal: 3.7, dmg: -10}], // 686
  ['gloves', 1, {critdmg: 67, hp: -9}], // 687
  ['tunic', 1, {steal: 3.6, dmg: -13}], // 688
  ['shoes', 1, {doom: 19, dr: -9}], // 689
  ['socks', 1, {dmg: 20, healing: -14}], // 690
  ['frame', 1, {stam: 15, gentle: 20}], // 691
  ['wheels', 1, {combo: 3.5, xp: 5}], // 692
  ['saddle', 1, {wind: 44, freeze: 2.4}], // 693
  ['tires', 1, {thorns: 3.5, weaken: 14}], // 694
  ['handlebars', 1, {crit: 8, weaken: 18}], // 695
  ['helmet', 1, {find: 12, stagger: 12}], // 696
  ['gloves', 1, {bleed: 18, thorns: 1.8}], // 697
  ['tunic', 1, {climb: 23, combo: 2.4}], // 698
  ['shoes', 1, {dr: 7, hp: 8}], // 699
  ['socks', 1, {poison: 11, dmg: 8}], // 700
  ['frame', 1, {dr: 8, sprint: 13}], // 701
  ['wheels', 1, {combo: 3.2, ward: 4}], // 702
  ['saddle', 1, {tempo: 17, find: 8}], // 703
  ['tires', 1, {ice: 11, lure: 33}], // 704
  ['handlebars', 1, {execute: 32, stagger: 12}], // 705
  ['helmet', 1, {find: 14, lastdr: 12}], // 706
  ['gloves', 1, {burn: 13, xp: 5}], // 707
  ['tunic', 1, {hp: 13, dr: 5}], // 708
  ['shoes', 1, {healing: 19, find: 9}], // 709
  ['socks', 1, {ward: 8, dodge: 5}], // 710
  ['frame', 1, {wind: 41, meter: 13}], // 711
  ['wheels', 1, {opener: 30, bleed: 12}], // 712
  ['saddle', 1, {tempo: 17, lastdr: 15}], // 713
  ['tires', 1, {climb: 20, gentle: 16}], // 714
  ['handlebars', 1, {jobs: 11, dr: 4}], // 715
  ['helmet', 1, {execute: 28, bleed: 12}], // 716
  ['gloves', 1, {shock: 2.8, doom: 9}], // 717
  ['tunic', 1, {shield: 18, thorns: 2.4}], // 718
  ['shoes', 1, {stagger: 18, jobs: 8}], // 719
  ['socks', 1, {friend: 44, steal: 1.6}], // 720
  ['frame', 1, {climb: 22, stagger: 10}], // 721
  ['wheels', 1, {opener: 23, bleed: 17}], // 722
  ['saddle', 1, {regen: 1.5, wind: 27}], // 723
  ['tires', 1, {find: 13, burn: 10}], // 724
  ['handlebars', 1, {tempo: 17, dodge: 7}], // 725
  ['helmet', 1, {lure: 47, stagger: 9}], // 726
  ['gloves', 1, {bleed: 22, lure: 38}], // 727
  ['tunic', 1, {hp: 10, friend: 41}], // 728
  ['shoes', 1, {execute: 27, stam: 8}], // 729
  ['socks', 1, {ice: 13, lastdr: 13}], // 730
  ['frame', 1, {lastdr: 17, ice: 8}], // 731
  ['wheels', 1, {stagger: 17, ward: 4}], // 732
  ['saddle', 1, {hp: 11, coins: 15}], // 733
  ['tires', 1, {steal: 2.1, stagger: 10}], // 734
  ['handlebars', 1, {crit: 7, stagger: 10}], // 735
  ['helmet', 1, {xp: 7, crit: 6}], // 736
  ['gloves', 1, {bleed: 23, ward: 5}], // 737
  ['tunic', 1, {climb: 20, thorns: 2.3}], // 738
  ['shoes', 1, {wind: 38, dodge: 6}], // 739
  ['socks', 1, {gentle: 29, climb: 17}], // 740
  ['frame', 1, {berserk: 37, hp: -12}], // 741
  ['wheels', 1, {steal: 4.3, dmg: -13}], // 742
  ['saddle', 1, {sprint: 29, healing: -14}], // 743
  ['tires', 1, {doom: 14, healing: -12}], // 744
  ['handlebars', 1, {boss: 16, dr: -8}], // 745
  ['helmet', 1, {steal: 3.1, hp: -8}], // 746
  ['gloves', 1, {dmg: 16, healing: -9}], // 747
  ['tunic', 1, {burn: 18, dr: -12}], // 748
  ['shoes', 1, {shield: 26, healing: -14}], // 749
  ['socks', 1, {dr: 10, dmg: -13}], // 750
  ['frame', 1, {dr: 9, xp: 6}], // 751
  ['wheels', 1, {dmg: 10, find: 9}], // 752
  ['saddle', 1, {ward: 6, steal: 1.6}], // 753
  ['tires', 1, {dodge: 7, burn: 8}], // 754
  ['handlebars', 1, {critdmg: 47, burn: 11}], // 755
  ['helmet', 1, {healing: 16, gentle: 21}], // 756
  ['gloves', 1, {poison: 12, ice: 7}], // 757
  ['tunic', 1, {thorns: 3.2, healing: 14}], // 758
  ['shoes', 1, {bleed: 21, regen: 1}], // 759
  ['socks', 1, {coins: 20, dr: 5}], // 760
  ['frame', 1, {hp: 13, freeze: 2.2}], // 761
  ['wheels', 1, {dmg: 10, bleed: 16}], // 762
  ['saddle', 1, {ward: 8, lastdr: 15}], // 763
  ['tires', 1, {dr: 7, combo: 2.2}], // 764
  ['handlebars', 1, {bleed: 21, lure: 36}], // 765
  ['helmet', 1, {lure: 59, healing: 14}], // 766
  ['gloves', 1, {friend: 58, coins: 16}], // 767
  ['tunic', 1, {steal: 3, opener: 21}], // 768
  ['shoes', 1, {critdmg: 43, dodge: 5}], // 769
  ['socks', 1, {gentle: 26, ambush: 6}], // 770
  ['frame', 1, {shield: 17, shock: 2.3}], // 771
  ['wheels', 1, {execute: 22, critdmg: 33}], // 772
  ['saddle', 1, {stamregen: 28, healing: 16}], // 773
  ['tires', 1, {dodge: 10, shield: 9}], // 774
  ['handlebars', 1, {bleed: 17, shock: 2.1}], // 775
  ['helmet', 1, {hp: 14, thorns: 2}], // 776
  ['gloves', 1, {burn: 14, crit: 5}], // 777
  ['tunic', 1, {hp: 10, bleed: 16}], // 778
  ['shoes', 1, {ambush: 8, boss: 8}], // 779
  ['socks', 1, {combo: 2.9, tempo: 12}], // 780
  ['frame', 1, {stamregen: 27, jobs: 7}], // 781
  ['wheels', 1, {execute: 28, freeze: 2.7}], // 782
  ['saddle', 1, {stam: 16, lure: 41}], // 783
  ['tires', 1, {ice: 12, berserk: 25}], // 784
  ['handlebars', 1, {critdmg: 37, doom: 9}], // 785
  ['helmet', 1, {xp: 9, regen: 1}], // 786
  ['gloves', 1, {weaken: 19, bleed: 16}], // 787
  ['tunic', 1, {thorns: 3.5, xp: 6}], // 788
  ['shoes', 1, {doom: 14, berserk: 18}], // 789
  ['socks', 1, {coins: 24, ward: 5}], // 790
  ['frame', 1, {opener: 28, stam: 12}], // 791
  ['wheels', 1, {meter: 24, friend: 37}], // 792
  ['saddle', 1, {combo: 3, shield: 10}], // 793
  ['tires', 1, {climb: 20, stagger: 9}], // 794
  ['handlebars', 1, {critdmg: 54, dodge: 6}], // 795
  ['helmet', 1, {xp: 6, jobs: 9}], // 796
  ['gloves', 1, {poison: 12, burn: 9}], // 797
  ['tunic', 1, {shield: 16, lastdr: 13}], // 798
  ['shoes', 1, {sprint: 21, wind: 27}], // 799
  ['socks', 1, {stamregen: 22, execute: 14}], // 800
  ['frame', 1, {dmg: 19, dr: -13}], // 801
  ['wheels', 1, {boss: 16, dr: -14}], // 802
  ['saddle', 1, {hp: 19, dmg: -13}], // 803
  ['tires', 1, {boss: 24, hp: -9}], // 804
  ['handlebars', 1, {critdmg: 76, dr: -12}], // 805
  ['helmet', 1, {shield: 22, healing: -13}], // 806
  ['gloves', 1, {execute: 31, dr: -11}], // 807
  ['tunic', 1, {dr: 12, dmg: -11}], // 808
  ['shoes', 1, {critdmg: 53, dr: -11}], // 809
  ['socks', 1, {berserk: 48, hp: -10}], // 810
  ['frame', 1, {lastdr: 21, shield: 12}], // 811
  ['wheels', 1, {execute: 23, berserk: 25}], // 812
  ['saddle', 1, {ward: 6, lastdr: 11}], // 813
  ['tires', 1, {tempo: 15, climb: 11}], // 814
  ['handlebars', 1, {critdmg: 38, freeze: 2.5}], // 815
  ['helmet', 1, {ice: 10, freeze: 2.7}], // 816
  ['gloves', 1, {freeze: 3.9, healing: 14}], // 817
  ['tunic', 1, {climb: 23, thorns: 2.2}], // 818
  ['shoes', 1, {stagger: 14, doom: 7}], // 819
  ['socks', 1, {boss: 15, steal: 1.6}], // 820
  ['frame', 1, {wind: 32, find: 9}], // 821
  ['wheels', 1, {opener: 21, tempo: 10}], // 822
  ['saddle', 1, {ward: 6, ice: 6}], // 823
  ['tires', 1, {dr: 7, execute: 17}], // 824
  ['handlebars', 1, {crit: 6, stamregen: 20}], // 825
  ['helmet', 1, {combo: 3.3, thorns: 2.5}], // 826
  ['gloves', 1, {bleed: 23, wind: 21}], // 827
  ['tunic', 1, {burn: 15, boss: 11}], // 828
  ['shoes', 1, {freeze: 3.9, hp: 11}], // 829
  ['socks', 1, {combo: 3.2, shock: 2.3}], // 830
  ['frame', 2, {critdmg: 265, hp: -18, jobs: 16}], // 831
  ['wheels', 2, {burn: 41, dr: -29, xp: 9}], // 832
  ['saddle', 2, {burn: 45, healing: -20, ice: 12}], // 833
  ['tires', 2, {critdmg: 267, dr: -26, wind: 47}], // 834
  ['handlebars', 2, {dr: 19, dmg: -29, wind: 67}], // 835
  ['helmet', 2, {burn: 48, healing: -17, shield: 18}], // 836
  ['gloves', 2, {steal: 9, dmg: -18, doom: 20}], // 837
  ['tunic', 2, {burn: 58, healing: -28, combo: 3.1}], // 838
  ['shoes', 2, {berserk: 138, hp: -16, bleed: 31}], // 839
  ['socks', 2, {boss: 54, dr: -24, lastdr: 29}], // 840
  ['frame', 2, {hp: 44}], // 841
  ['wheels', 2, {shield: 52}], // 842
  ['saddle', 2, {stam: 37}], // 843
  ['tires', 2, {ice: 26}], // 844
  ['handlebars', 2, {weaken: 60}], // 845
  ['helmet', 2, {find: 51}], // 846
  ['gloves', 2, {poison: 28}], // 847
  ['tunic', 2, {steal: 7.8}], // 848
  ['shoes', 2, {ward: 23}], // 849
  ['socks', 2, {stam: 41}], // 850
  ['frame', 2, {shield: 24, execute: 44, freeze: 5.6}], // 851
  ['wheels', 2, {sprint: 45, lure: 75, steal: 3.3}], // 852
  ['saddle', 2, {ward: 10, dmg: 11, lastdr: 27}], // 853
  ['tires', 2, {thorns: 8.1, crit: 8, combo: 4.3}], // 854
  ['handlebars', 2, {find: 22, freeze: 3.8, friend: 88}], // 855
  ['helmet', 2, {critdmg: 148, dodge: 14, execute: 45}], // 856
  ['gloves', 2, {weaken: 43, dodge: 10, berserk: 47}], // 857
  ['tunic', 2, {regen: 3.6, climb: 21, crit: 9}], // 858
  ['shoes', 2, {friend: 141, stamregen: 41, weaken: 28}], // 859
  ['socks', 2, {gentle: 68, hp: 21, shield: 28}], // 860
  ['frame', 2, {shield: 39, execute: 33, stagger: 20}], // 861
  ['wheels', 2, {jobs: 21, wind: 47, healing: 22}], // 862
  ['saddle', 2, {gentle: 52, ice: 11, berserk: 58}], // 863
  ['tires', 2, {ice: 16, dr: 12, xp: 14}], // 864
  ['handlebars', 2, {ward: 14, xp: 9, weaken: 29}], // 865
  ['helmet', 2, {wind: 85, stam: 21, steal: 3}], // 866
  ['gloves', 2, {bleed: 38, doom: 12, dodge: 10}], // 867
  ['tunic', 2, {shield: 32, ice: 16, steal: 3.3}], // 868
  ['shoes', 2, {sprint: 34, dodge: 9, lure: 80}], // 869
  ['socks', 2, {gentle: 70, execute: 28, poison: 19}], // 870
  ['frame', 2, {execute: 90, healing: -18, regen: 2.2}], // 871
  ['wheels', 2, {hp: 44, dmg: -21, sprint: 39}], // 872
  ['saddle', 2, {hp: 43, dmg: -27, jobs: 15}], // 873
  ['tires', 2, {dr: 27, dmg: -21, coins: 22}], // 874
  ['handlebars', 2, {hp: 51, dmg: -18, bleed: 22}], // 875
  ['helmet', 2, {dmg: 38, healing: -19, stagger: 21}], // 876
  ['gloves', 2, {boss: 48, hp: -28, doom: 13}], // 877
  ['tunic', 2, {burn: 59, healing: -17, lure: 88}], // 878
  ['shoes', 2, {steal: 8, hp: -29, crit: 8}], // 879
  ['socks', 2, {dmg: 31, dr: -24, ward: 8}], // 880
  ['frame', 2, {shield: 45}], // 881
  ['wheels', 2, {xp: 16}], // 882
  ['saddle', 2, {freeze: 10.7}], // 883
  ['tires', 2, {dmg: 36}], // 884
  ['handlebars', 2, {jobs: 40}], // 885
  ['helmet', 2, {thorns: 8.3}], // 886
  ['gloves', 2, {meter: 54}], // 887
  ['tunic', 2, {shield: 40}], // 888
  ['shoes', 2, {ambush: 25}], // 889
  ['socks', 2, {hp: 44}], // 890
  ['frame', 2, {ward: 11, healing: 27, lure: 82}], // 891
  ['wheels', 2, {opener: 54, bleed: 32, weaken: 24}], // 892
  ['saddle', 2, {dodge: 21, lure: 83, hp: 20}], // 893
  ['tires', 2, {ambush: 23, stam: 16, shield: 20}], // 894
  ['handlebars', 2, {critdmg: 90, doom: 19, coins: 36}], // 895
  ['helmet', 2, {lastdr: 40, combo: 3.8, dodge: 13}], // 896
  ['gloves', 2, {poison: 24, wind: 50, stagger: 27}], // 897
  ['tunic', 2, {shield: 30, tempo: 18, ward: 10}], // 898
  ['shoes', 2, {sprint: 56, lastdr: 27, critdmg: 94}], // 899
  ['socks', 2, {sprint: 36, gentle: 44, poison: 19}], // 900
  ['frame', 2, {burn: 33, opener: 40, weaken: 28}], // 901
  ['wheels', 2, {regen: 3.9, shock: 5.7, freeze: 4.1}], // 902
  ['saddle', 2, {regen: 3.2, burn: 17, climb: 21}], // 903
  ['tires', 2, {dr: 10, opener: 37, gentle: 47}], // 904
  ['handlebars', 2, {stagger: 24, friend: 94, sprint: 40}], // 905
  ['helmet', 2, {healing: 41, burn: 24, sprint: 40}], // 906
  ['gloves', 2, {stam: 23, sprint: 38, meter: 23}], // 907
  ['tunic', 2, {shield: 27, dr: 9, thorns: 6.2}], // 908
  ['shoes', 2, {freeze: 8.1, friend: 71, climb: 25}], // 909
  ['socks', 2, {gentle: 46, dodge: 10, find: 18}], // 910
  ['frame', 2, {shield: 40, healing: -23, ward: 10}], // 911
  ['wheels', 2, {burn: 51, dr: -16, stamregen: 28}], // 912
  ['saddle', 2, {dmg: 41, hp: -26, regen: 2.5}], // 913
  ['tires', 2, {doom: 35, healing: -26, ice: 16}], // 914
  ['handlebars', 2, {burn: 48, dr: -24, jobs: 21}], // 915
  ['helmet', 2, {dr: 27, dmg: -20, friend: 70}], // 916
  ['gloves', 2, {berserk: 134, healing: -17, coins: 37}], // 917
  ['tunic', 2, {hp: 48, dmg: -17, thorns: 3.6}], // 918
  ['shoes', 2, {berserk: 97, hp: -17, boss: 14}], // 919
  ['socks', 2, {critdmg: 177, hp: -19, berserk: 54}], // 920
  ['frame', 2, {lastdr: 55}], // 921
  ['wheels', 2, {opener: 79}], // 922
  ['saddle', 2, {stamregen: 129}], // 923
  ['tires', 2, {climb: 67}], // 924
  ['handlebars', 2, {bleed: 68}], // 925
  ['helmet', 2, {coins: 89}], // 926
  ['gloves', 2, {bleed: 66}], // 927
  ['tunic', 2, {hp: 40}], // 928
  ['shoes', 2, {shield: 35}], // 929
  ['socks', 2, {gentle: 89}], // 930
  ['frame', 2, {wind: 68, dmg: 15, execute: 53}], // 931
  ['wheels', 2, {stagger: 39, lastdr: 24, bleed: 34}], // 932
  ['saddle', 2, {execute: 77, thorns: 4.6, hp: 13}], // 933
  ['tires', 2, {thorns: 7.5, dr: 7, hp: 15}], // 934
  ['handlebars', 2, {critdmg: 148, bleed: 25, ward: 11}], // 935
  ['helmet', 2, {regen: 2.2, stamregen: 60, meter: 30}], // 936
  ['gloves', 2, {gentle: 67, healing: 24, ward: 8}], // 937
  ['tunic', 2, {hp: 26, lastdr: 25, friend: 65}], // 938
  ['shoes', 2, {dodge: 21, lastdr: 23, find: 23}], // 939
  ['socks', 2, {regen: 3.1, dodge: 11, thorns: 6.4}], // 940
  ['frame', 2, {lastdr: 43, berserk: 47, xp: 9}], // 941
  ['wheels', 2, {dmg: 18, coins: 37, friend: 92}], // 942
  ['saddle', 2, {regen: 3.7, find: 19, jobs: 16}], // 943
  ['tires', 2, {thorns: 9.5, weaken: 30, lastdr: 30}], // 944
  ['handlebars', 2, {jobs: 24, opener: 31, sprint: 38}], // 945
  ['helmet', 2, {find: 28, critdmg: 70, weaken: 25}], // 946
  ['gloves', 2, {shock: 6.8, sprint: 34, crit: 10}], // 947
  ['tunic', 2, {climb: 44, dr: 8, critdmg: 57}], // 948
  ['shoes', 2, {ambush: 13, berserk: 50, climb: 20}], // 949
  ['socks', 2, {shock: 8.5, tempo: 18, meter: 30}], // 950
  ['frame', 2, {dr: 23, dmg: -23, execute: 41}], // 951
  ['wheels', 2, {sprint: 69, hp: -26, tempo: 14}], // 952
  ['saddle', 2, {critdmg: 223, hp: -17, meter: 25}], // 953
  ['tires', 2, {hp: 49, dmg: -29, coins: 34}], // 954
  ['handlebars', 2, {hp: 47, dmg: -24, xp: 10}], // 955
  ['helmet', 2, {burn: 44, dr: -17, jobs: 20}], // 956
  ['gloves', 2, {shield: 44, healing: -29, shock: 3.5}], // 957
  ['tunic', 2, {sprint: 104, hp: -29, lastdr: 28}], // 958
  ['shoes', 2, {hp: 35, dmg: -22, dr: 10}], // 959
  ['socks', 2, {sprint: 85, hp: -27, bleed: 24}], // 960
  ['frame', 2, {shield: 54}], // 961
  ['wheels', 2, {boss: 38}], // 962
  ['saddle', 2, {climb: 67}], // 963
  ['tires', 2, {stagger: 56}], // 964
  ['handlebars', 2, {crit: 17}], // 965
  ['helmet', 2, {find: 30}], // 966
  ['gloves', 2, {shock: 9.7}], // 967
  ['tunic', 2, {hp: 36}], // 968
  ['shoes', 2, {dodge: 23}], // 969
  ['socks', 2, {lure: 202}], // 970
  ['frame', 2, {critdmg: 116, coins: 41, dodge: 10}], // 971
  ['wheels', 2, {opener: 48, crit: 7, sprint: 25}], // 972
  ['saddle', 2, {stam: 37, gentle: 48, tempo: 23}], // 973
  ['tires', 2, {thorns: 9.8, steal: 3.8, execute: 51}], // 974
  ['handlebars', 2, {bleed: 39, tempo: 17, find: 23}], // 975
  ['helmet', 2, {wind: 62, find: 13, shock: 6.1}], // 976
  ['gloves', 2, {burn: 27, xp: 12, wind: 64}], // 977
  ['tunic', 2, {steal: 6.1, meter: 31, find: 13}], // 978
  ['shoes', 2, {execute: 56, dmg: 13, climb: 28}], // 979
  ['socks', 2, {shock: 5.4, shield: 23, climb: 27}], // 980
  ['frame', 2, {hp: 26, sprint: 23, shield: 24}], // 981
  ['wheels', 2, {thorns: 8.5, wind: 63, burn: 17}], // 982
  ['saddle', 2, {ward: 14, meter: 25, crit: 8}], // 983
  ['tires', 2, {climb: 41, poison: 17, lure: 79}], // 984
  ['handlebars', 2, {jobs: 19, doom: 12, climb: 31}], // 985
  ['helmet', 2, {opener: 42, lastdr: 33, xp: 12}], // 986
  ['gloves', 2, {wind: 64, stamregen: 29, lure: 84}], // 987
  ['tunic', 2, {thorns: 9.1, ice: 17, shield: 23}], // 988
  ['shoes', 2, {sprint: 40, hp: 19, regen: 2.2}], // 989
  ['socks', 2, {gentle: 69, lastdr: 24, regen: 1.4}], // 990
  ['frame', 2, {shield: 68, healing: -29, friend: 72}], // 991
  ['wheels', 2, {boss: 46, dr: -23, combo: 4.6}], // 992
  ['saddle', 2, {sprint: 102, healing: -19, ward: 10}], // 993
  ['tires', 2, {burn: 58, healing: -29, stam: 27}], // 994
  ['handlebars', 2, {burn: 59, healing: -23, ice: 15}], // 995
  ['helmet', 2, {execute: 136, dr: -18, critdmg: 82}], // 996
  ['gloves', 2, {sprint: 104, healing: -24, critdmg: 99}], // 997
  ['tunic', 2, {shield: 68, healing: -19, steal: 3.4}], // 998
  ['shoes', 2, {berserk: 86, hp: -30, doom: 15}], // 999
  ['socks', 2, {boss: 38, dr: -24, xp: 13}] // 1000
];
