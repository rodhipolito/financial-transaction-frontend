import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function Dashboard() {
  const [accounts, setAccounts] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ amount: '', description: '', toAccountId: '' });
  const [action, setAction] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [message, setMessage] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchAccounts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await api.get('/api/Accounts');
      setAccounts(response.data);
      if (response.data.length > 0) {
        setSelectedAccount(response.data[0]);
        fetchTransactions(response.data[0].id);
      }
    } catch {
      logout();
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async (accountId) => {
    try {
      const response = await api.get(`/api/Transactions/${accountId}`);
      setTransactions(response.data);
    } catch {
      setTransactions([]);
    }
  };

  const createAccount = async () => {
    try {
      await api.post('/api/Accounts', { type: 0, currency: 'EUR' });
      fetchAccounts();
      setMessage('Account created successfully!');
    } catch {
      setMessage('Error creating account.');
    }
  };

  const handleSearchUser = async (query) => {
    setSearchQuery(query);
    setForm({ ...form, toAccountId: '' });

    if (query.length < 2) { setSearchResults([]); return; }

    setSearchLoading(true);
    try {
      const res = await api.get(`/api/Accounts/search?q=${encodeURIComponent(query)}`);
      setSearchResults(res.data);
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleTransaction = async () => {
    if (action === 'transfer' && !form.toAccountId) {
      setMessage('Please select a recipient account from the search results.');
      return;
    }
    try {
      const payload = action === 'transfer'
        ? { fromAccountId: selectedAccount.id, toAccountId: form.toAccountId, amount: parseFloat(form.amount), description: form.description }
        : { accountId: selectedAccount.id, amount: parseFloat(form.amount), description: form.description };

      await api.post(`/api/Transactions/${action}`, payload);
      setMessage(`${action} successful!`);
      setForm({ amount: '', description: '', toAccountId: '' });
      setAction(null);
      fetchAccounts();
      fetchTransactions(selectedAccount.id);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Transaction failed.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (loading) return <div style={styles.loading}>Loading...</div>;

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>🏦 Financial Dashboard</h1>
        <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
      </div>

      <div style={styles.content}>
        {/* Accounts */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>My Accounts</h2>
            <button style={styles.btnSmall} onClick={createAccount}>+ New Account</button>
          </div>

          {accounts.length === 0 ? (
            <p style={styles.empty}>No accounts yet. Create one!</p>
          ) : (
            accounts.map(account => (
              <div
                key={account.id}
                style={{
                  ...styles.accountCard,
                  border: selectedAccount?.id === account.id ? '2px solid #e94560' : '2px solid transparent'
                }}
                onClick={() => {
                  setSelectedAccount(account);
                  fetchTransactions(account.id);
                }}
              >
                <p style={styles.accountType}>
                  {account.type === 0 ? '💳 Checking' : account.type === 1 ? '💰 Savings' : '📈 Investment'}
                </p>
                <p style={styles.accountBalance}>{account.balance.toFixed(2)} {account.currency}</p>
              </div>
            ))
          )}
        </div>

        {/* Transactions */}
        {selectedAccount && (
          <div style={styles.section}>
            <h2 style={styles.sectionTitle}>Transactions</h2>

            {/* Action Buttons */}
            <div style={styles.actionButtons}>
              <button style={styles.btnDeposit} onClick={() => setAction('deposit')}>+ Deposit</button>
              <button style={styles.btnWithdraw} onClick={() => setAction('withdraw')}>- Withdraw</button>
              <button style={styles.btnTransfer} onClick={() => setAction('transfer')}>⇄ Transfer</button>
            </div>

            {/* Transaction Form */}
            {action && (
              <div style={styles.form}>
                <h3 style={styles.formTitle}>{action.charAt(0).toUpperCase() + action.slice(1)}</h3>
                {action === 'transfer' && (
                  <div style={{ position: 'relative' }}>
                    <input
                      placeholder="Search recipient by name or email..."
                      value={searchQuery}
                      onChange={(e) => handleSearchUser(e.target.value)}
                      style={styles.input}
                    />

                    {searchLoading && <p style={{ color: '#aaa', margin: '4px 0' }}>Searching...</p>}

                    {searchResults.length > 0 && (
                      <ul style={styles.searchList}>
                        {searchResults.map((account) => (
                          <li
                            key={account.id}
                            onClick={() => {
                              setForm({ ...form, toAccountId: account.id });
                              setSearchQuery(`${account.userName} (${account.email})`);
                              setSearchResults([]);
                            }}
                            style={styles.searchItem}
                            onMouseEnter={e => e.currentTarget.style.background = '#243444'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                          >
                            <strong>{account.userName}</strong> — {account.email}
                            <br />
                            <small style={{ color: '#aaa' }}>{account.type} · {account.currency}</small>
                          </li>
                        ))}
                      </ul>
                    )}

                    {form.toAccountId && (
                      <p style={{ color: '#4caf50', fontSize: 12, marginTop: 4 }}>
                        ✓ Account selected
                      </p>
                    )}
                  </div>
                )}
                <input
                  style={styles.input}
                  placeholder="Amount"
                  type="number"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
                <input
                  style={styles.input}
                  placeholder="Description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button style={styles.btnConfirm} onClick={handleTransaction}>Confirm</button>
                  <button style={styles.btnCancel} onClick={() => {
                    setAction(null);
                    setSearchQuery('');
                    setSearchResults([]);
                    setForm({ amount: '', description: '', toAccountId: '' });
                  }}>Cancel</button>
                </div>
              </div>
            )}

            {message && <p style={styles.message}>{message}</p>}

            {/* Transaction List */}
            {transactions.length === 0 ? (
              <p style={styles.empty}>No transactions yet.</p>
            ) : (
              transactions.map(tx => (
                <div key={tx.id} style={styles.txCard}>
                  <div>
                    <p style={styles.txType}>
                      {tx.type === 0 ? '⬆️ Deposit' : tx.type === 1 ? '⬇️ Withdrawal' : '⇄ Transfer'}
                    </p>
                    <p style={styles.txDesc}>{tx.description}</p>
                  </div>
                  <p style={{
                    ...styles.txAmount,
                    color: (tx.type === 0 || (tx.type === 2 && tx.destinationAccountId === selectedAccount.id)) ? '#4caf50' : '#e94560'
                  }}>
                    {(tx.type === 0 || (tx.type === 2 && tx.destinationAccountId === selectedAccount.id)) ? '+' : '-'}{tx.amount.toFixed(2)} {tx.currency}
                  </p>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', background: '#1a1a2e', color: '#fff' },
  loading: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#1a1a2e', color: '#fff', fontSize: '24px' },
  header: { background: '#0f3460', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: '#e94560', margin: 0 },
  logoutBtn: { background: 'transparent', color: '#aaa', border: '1px solid #aaa', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' },
  content: { padding: '32px', display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px' },
  section: { background: '#0f3460', borderRadius: '16px', padding: '24px' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  sectionTitle: { color: '#fff', margin: 0 },
  accountCard: { background: '#1a1a2e', borderRadius: '12px', padding: '16px', marginBottom: '12px', cursor: 'pointer' },
  accountType: { color: '#aaa', margin: '0 0 4px 0', fontSize: '14px' },
  accountBalance: { color: '#fff', margin: 0, fontSize: '24px', fontWeight: 'bold' },
  actionButtons: { display: 'flex', gap: '8px', marginBottom: '16px' },
  btnDeposit: { flex: 1, padding: '10px', background: '#4caf50', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  btnWithdraw: { flex: 1, padding: '10px', background: '#e94560', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  btnTransfer: { flex: 1, padding: '10px', background: '#ff9800', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  btnSmall: { background: '#e94560', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' },
  form: { background: '#1a1a2e', borderRadius: '12px', padding: '16px', marginBottom: '16px' },
  formTitle: { color: '#fff', margin: '0 0 12px 0' },
  input: { width: '100%', padding: '10px', marginBottom: '10px', borderRadius: '8px', border: 'none', background: '#0f3460', color: '#fff', boxSizing: 'border-box' },
  btnConfirm: { flex: 1, padding: '10px', background: '#e94560', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  btnCancel: { flex: 1, padding: '10px', background: '#333', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' },
  message: { color: '#4caf50', textAlign: 'center', marginBottom: '12px' },
  empty: { color: '#aaa', textAlign: 'center' },
  txCard: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#1a1a2e', borderRadius: '8px', padding: '12px', marginBottom: '8px' },
  txType: { color: '#fff', margin: '0 0 4px 0', fontWeight: 'bold' },
  txDesc: { color: '#aaa', margin: 0, fontSize: '14px' },
  txAmount: { fontWeight: 'bold', fontSize: '18px' },
  searchList: { listStyle: 'none', margin: '0 0 10px 0', padding: 0, background: '#0f3460', borderRadius: '8px', overflow: 'hidden' },
  searchItem: { padding: '10px 12px', cursor: 'pointer', borderBottom: '1px solid #1a1a2e', color: '#fff', fontSize: '14px' },
};