import assert from 'node:assert/strict'
import test from 'node:test'
import { balanceCost, balanceLevel, createBalanceService, parseAccountBalance, parseOfficialBalance } from '../src/server/balance.js'
import { balanceDifference, displayBalance } from '../src/client/balance.js'

const payload = (cny = '8.79', usd = '2.50') => ({
  is_available: true,
  balance_infos: [
    { currency: 'CNY', total_balance: cny, granted_balance: '1.00', topped_up_balance: '7.79' },
    { currency: 'USD', total_balance: usd, granted_balance: '0.50', topped_up_balance: '2.00' },
  ],
})

function host(key = 'test-only-key') {
  let resolves = 0
  return {
    ctx: { get(name: string) { return name === 'credentials' ? { resolve: async () => { resolves++; return { value: key } } } : null } },
    resolves: () => resolves,
  }
}

test('官方余额保留全部币种，非法金额不静默当 0', () => {
  const wallets = parseOfficialBalance(payload('9.9902690000000000'))
  assert.equal(wallets.length, 2)
  assert.equal(wallets[0].total, '9.9902690000000000')
  assert.equal(wallets[1].currency, 'USD')
  assert.throws(() => parseOfficialBalance(payload('not-a-number')), /金额|total_balance/)
  assert.throws(() => parseOfficialBalance({ balance_infos: [] }), /balance_infos/)
})

test('扣费只认同币种余额下降，充值与未知币种不编造', () => {
  const before = parseOfficialBalance(payload('10.00', '3.00'))
  const after = parseOfficialBalance(payload('9.98', '3.00'))
  assert.deepEqual(balanceCost(before, after), { currency: 'CNY', amount: '0.02' })
  assert.deepEqual(balanceDifference(before, after), { currency: 'CNY', amount: '0.02' })
  assert.equal(displayBalance('9.9902690000000000'), '9.99')
  const smallBefore = parseOfficialBalance(payload('1.000000', '3.00'))
  const smallAfter = parseOfficialBalance(payload('0.999001', '3.00'))
  assert.deepEqual(balanceCost(smallBefore, smallAfter), { currency: 'CNY', amount: '0.000999' })
  assert.deepEqual(balanceDifference(smallBefore, smallAfter), { currency: 'CNY', amount: '0.000999' })
  assert.equal(balanceCost(after, before), null)
  assert.equal(balanceCost([], after), null)
  assert.equal(balanceLevel(parseOfficialBalance(payload('4.99'))), 'low')
  assert.equal(balanceLevel(parseOfficialBalance(payload('0'))), 'empty')
  assert.equal(balanceLevel(parseOfficialBalance(payload('20', '0.10'))), 'low')
  assert.equal(balanceLevel([{ currency: 'EUR', total: '0.10', granted: '0', toppedUp: '0.10' }]), 'normal')
})

test('DSH 账号钱包按币种合并充值与赠送，异常状态不伪造 0', () => {
  const wallets = parseAccountBalance({
    status: 'ready',
    value: [{ currency: 'CNY', balance: '1.00' }, { currency: 'CNY', balance: '2.50' }],
    bonusWallets: [{ currency: 'CNY', balance: '0.50' }, { currency: 'USD', balance: '1.25' }],
  })
  assert.deepEqual(wallets, [
    { currency: 'CNY', total: '4', granted: '0.5', toppedUp: '3.5' },
    { currency: 'USD', total: '1.25', granted: '1.25', toppedUp: '0' },
  ])
  assert.throws(() => parseAccountBalance(null), /未登录/)
  assert.throws(() => parseAccountBalance({ status: 'ready', value: [], bonusWallets: [] }), /没有充值钱包/)
})

test('DSH 账号只调宿主账号服务，不解析 Key、不发 HTTP', async () => {
  let accountCalls = 0
  let credentialCalls = 0
  let requests = 0
  const service = createBalanceService({
    get(name: string) {
      if (name === 'deepseekAccount') return {
        getBalance: async (metadata: { version: string; locale: string }) => {
          accountCalls++
          assert.equal(metadata.version, '1.2.1')
          assert.equal(metadata.locale, 'zh-CN')
          return { status: 'ready', value: [{ currency: 'CNY', balance: '1.00' }], bonusWallets: [] }
        },
      }
      if (name === 'credentials') return { resolve: async () => { credentialCalls++; return { value: 'unused' } } }
      return null
    },
  }, {
    route: () => ({ provider: 'deepseek-account', model: 'DeepSeek-V4.1-Flash' }),
    accountVersion: async () => '1.2.1',
    fetchImpl: async () => { requests++; return new Response('{}') },
  })
  const state = await service.query()
  assert.equal(state.supported, true)
  assert.equal(state.provider, 'deepseek-account')
  assert.equal(state.wallets[0]?.total, '1')
  assert.equal(accountCalls, 1)
  assert.equal(credentialCalls, 0)
  assert.equal(requests, 0)
})

test('插件模型不解析 Key、不请求，也没有伪余额', async () => {
  const h = host()
  let requests = 0
  const service = createBalanceService(h.ctx, {
    route: () => ({ provider: 'plugin-extension', model: 'custom' }),
    fetchImpl: async () => { requests++; return new Response(JSON.stringify(payload())) },
  })
  const state = await service.query()
  assert.equal(state.supported, false)
  assert.equal(state.wallets.length, 0)
  assert.equal(requests, 0)
  assert.equal(h.resolves(), 0)
})

test('官方查询共享 inflight，响应与快照不含 Key', async () => {
  const h = host()
  let requests = 0
  let authorization = ''
  const service = createBalanceService(h.ctx, {
    route: () => ({ provider: 'deepseek-official', model: 'deepseek-chat' }),
    now: () => 123456,
    fetchImpl: async (_url, init) => {
      requests++
      authorization = String((init?.headers as Record<string, string>).Authorization)
      return new Response(JSON.stringify(payload()), { status: 200 })
    },
  })
  const [a, b] = await Promise.all([service.query(), service.query()])
  assert.equal(requests, 1)
  assert.equal(authorization, 'Bearer test-only-key')
  assert.equal(a.updatedAt, 123456)
  assert.deepEqual(a.wallets, b.wallets)
  assert.equal(JSON.stringify(a).includes('test-only-key'), false)
  assert.equal(JSON.stringify(a).includes('Authorization'), false)
})

test('缺少官方 Key 时自动查询静默跳过，手动查询明确失败', async () => {
  const h = host('')
  let requests = 0
  const service = createBalanceService(h.ctx, {
    route: () => ({ provider: 'deepseek-official', model: 'deepseek-chat' }),
    fetchImpl: async () => { requests++; return new Response(JSON.stringify(payload())) },
  })
  await service.autoQuery()
  assert.equal(requests, 0)
  await assert.rejects(service.query(), /未配置 DeepSeek 官方 API Key/)
})

test('低余额跨档只通知一次，普通余额变化不通知', async () => {
  const h = host()
  const balances = ['8.00', '7.50', '4.99', '4.50']
  let calls = 0
  const service = createBalanceService(h.ctx, {
    route: () => ({ provider: 'deepseek-official', model: 'deepseek-chat' }),
    now: () => 1000 + calls,
    fetchImpl: async () => new Response(JSON.stringify(payload(balances[Math.min(calls++, balances.length - 1)], '5.00'))),
  })
  assert.equal((await service.query()).notice, null)
  assert.equal((await service.query()).notice, null)
  const low = await service.query()
  assert.match(low.notice?.text ?? '', /余额偏低/)
  const again = await service.query()
  assert.equal(again.notice?.at, low.notice?.at)
})
