import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MapPin,
  Plus,
  CreditCard,
  Smartphone,
  Banknote,
  CheckCircle2,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import { useCart } from '../../context/CartContext';
import { formatPrice } from '../../utils/formatters';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { cart, fetchCart, applyCoupon } = useCart();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [instructions, setInstructions] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [upiId, setUpiId] = useState('customer@okaxis');
  const [couponInput, setCouponInput] = useState('');
  const [placing, setPlacing] = useState(false);
  const [rzpModal, setRzpModal] = useState(null);

  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    recipient_name: '',
    phone: '',
    address_line1: '',
    address_line2: '',
    landmark: '',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560034',
  });

  const loadAddresses = async () => {
    try {
      const { data } = await api.get('/addresses');
      const list = data.addresses || [];
      setAddresses(list);
      if (list.length && !selectedAddressId) {
        const def = list.find((a) => a.is_default) || list[0];
        setSelectedAddressId(def.id);
      }
    } catch {}
  };

  useEffect(() => {
    loadAddresses();
    fetchCart();
  }, []);

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post('/addresses', { ...addrForm, is_default: addresses.length === 0 });
      toast.success('Address saved!');
      setShowAddressForm(false);
      await loadAddresses();
      setSelectedAddressId(data.address.id);
      setAddrForm({
        label: 'Home',
        recipient_name: '',
        phone: '',
        address_line1: '',
        address_line2: '',
        landmark: '',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560034',
      });
    } catch (err) {
      toast.error(err.userMessage || 'Could not save address.');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address.');
      return;
    }
    if (cart.items.length === 0) {
      toast.error('Your cart is empty.');
      return navigate('/products');
    }
    if (paymentMethod === 'upi' && !upiId.includes('@')) {
      toast.error('Please enter a valid UPI ID (e.g. name@okaxis).');
      return;
    }

    try {
      setPlacing(true);
      const { data } = await api.post('/orders', {
        address_id: selectedAddressId,
        delivery_instructions: instructions,
        payment_method: paymentMethod,
        upi_id: paymentMethod === 'upi' ? upiId : null,
        coupon_code: cart.coupon?.code || null,
      });

      const createdOrder = data.order;

      if (paymentMethod === 'razorpay') {
        const payRes = await api.post('/payments/create', { order_id: createdOrder.id });
        setRzpModal({ order: createdOrder, paymentData: payRes.data });
        setPlacing(false);
        return;
      }

      await fetchCart();
      toast.success('Order placed successfully!');
      navigate(`/order-confirmation/${createdOrder.id}`);
    } catch (err) {
      toast.error(err.userMessage || 'Could not place order.');
      setPlacing(false);
    }
  };

  const completeRazorpayTestPayment = async () => {
    if (!rzpModal) return;
    try {
      setPlacing(true);
      await api.post('/payments/verify', {
        order_id: rzpModal.order.id,
        razorpay_order_id: rzpModal.paymentData.razorpayOrder?.id,
        razorpay_payment_id: `pay_test_${Date.now()}`,
        method: 'razorpay',
      });
      await fetchCart();
      toast.success('Razorpay test payment verified!');
      const orderId = rzpModal.order.id;
      setRzpModal(null);
      navigate(`/order-confirmation/${orderId}`);
    } catch (err) {
      toast.error(err.userMessage || 'Payment verification failed.');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#111111] mb-6">Checkout</h1>

      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-6">
          {/* 1. Delivery Address */}
          <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-extrabold text-[#111111] flex items-center gap-2">
                <MapPin className="w-5 h-5 text-[#0C831F]" /> Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowAddressForm((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#0C831F] bg-emerald-50 px-3 py-2 rounded-xl hover:bg-emerald-100 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Add New Address
              </button>
            </div>

            {showAddressForm && (
              <form
                onSubmit={handleSaveAddress}
                className="mb-5 p-4 rounded-2xl bg-[#F7F7F7] border border-neutral-200 grid sm:grid-cols-2 gap-3"
              >
                <select
                  value={addrForm.label}
                  onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm font-semibold"
                >
                  <option value="Home">Home</option>
                  <option value="Work">Work</option>
                  <option value="Other">Other</option>
                </select>
                <input
                  required
                  placeholder="Recipient Name"
                  value={addrForm.recipient_name}
                  onChange={(e) => setAddrForm({ ...addrForm, recipient_name: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm"
                />
                <input
                  required
                  placeholder="Phone Number"
                  value={addrForm.phone}
                  onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm"
                />
                <input
                  required
                  placeholder="Flat / House No., Building"
                  value={addrForm.address_line1}
                  onChange={(e) => setAddrForm({ ...addrForm, address_line1: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm"
                />
                <input
                  placeholder="Street / Area"
                  value={addrForm.address_line2}
                  onChange={(e) => setAddrForm({ ...addrForm, address_line2: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm"
                />
                <input
                  placeholder="Landmark (optional)"
                  value={addrForm.landmark}
                  onChange={(e) => setAddrForm({ ...addrForm, landmark: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm"
                />
                <input
                  required
                  placeholder="City"
                  value={addrForm.city}
                  onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="State"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm"
                  />
                  <input
                    required
                    placeholder="Pincode"
                    value={addrForm.pincode}
                    onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl border border-neutral-200 bg-white text-sm"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="px-4 py-2 rounded-xl border border-neutral-300 text-xs font-bold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-bold"
                  >
                    Save Address
                  </button>
                </div>
              </form>
            )}

            {addresses.length === 0 ? (
              <p className="text-sm text-neutral-500">
                No saved addresses yet. Click &ldquo;Add New Address&rdquo; above to continue.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {addresses.map((addr) => {
                  const selected = selectedAddressId === addr.id;
                  return (
                    <button
                      type="button"
                      key={addr.id}
                      onClick={() => setSelectedAddressId(addr.id)}
                      className={`text-left p-4 rounded-2xl border-2 transition ${
                        selected
                          ? 'border-[#111111] bg-[#FFF9D6]'
                          : 'border-neutral-200 hover:border-[#F7D51D]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-extrabold uppercase px-2 py-0.5 rounded-md bg-white border border-black/10">
                          {addr.label}
                        </span>
                        {selected && <CheckCircle2 className="w-5 h-5 text-[#0C831F]" />}
                      </div>
                      <p className="text-sm font-bold text-[#111111]">{addr.recipient_name}</p>
                      <p className="text-xs text-neutral-600 mt-0.5">
                        {addr.address_line1}
                        {addr.address_line2 ? `, ${addr.address_line2}` : ''}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                      <p className="text-xs font-semibold text-neutral-700 mt-1">📞 {addr.phone}</p>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-5">
              <label className="text-xs font-bold text-neutral-600 block mb-1.5">
                Delivery Instructions (Optional)
              </label>
              <input
                type="text"
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Leave at door, call upon arrival, avoid ringing bell..."
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
              />
            </div>
          </div>

          {/* 2. Payment Method */}
          <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card">
            <h2 className="text-lg font-extrabold text-[#111111] mb-4 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#0C831F]" /> Payment Method
            </h2>
            <div className="space-y-3">
              {[
                {
                  id: 'cod',
                  icon: Banknote,
                  title: 'Cash on Delivery',
                  desc: 'Pay by cash or scan QR when your order arrives',
                },
                {
                  id: 'upi',
                  icon: Smartphone,
                  title: 'UPI Instant Pay',
                  desc: 'GPay, PhonePe, Paytm or any BHIM UPI ID',
                },
                {
                  id: 'razorpay',
                  icon: CreditCard,
                  title: 'Razorpay (Test Mode)',
                  desc: 'Cards, Netbanking, Wallets via Razorpay test gateway',
                },
              ].map(({ id, icon: Icon, title, desc }) => (
                <div
                  key={id}
                  onClick={() => setPaymentMethod(id)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition ${
                    paymentMethod === id
                      ? 'border-[#111111] bg-[#FFF9D6]'
                      : 'border-neutral-200 hover:border-[#F7D51D]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-black/10 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5 text-[#111111]" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-extrabold text-[#111111]">{title}</p>
                      <p className="text-xs text-neutral-500">{desc}</p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                        paymentMethod === id ? 'border-[#0C831F] bg-[#0C831F]' : 'border-neutral-300'
                      }`}
                    >
                      {paymentMethod === id && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </div>
                  {id === 'upi' && paymentMethod === 'upi' && (
                    <div className="mt-3 pl-13" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="text"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        placeholder="yourname@okaxis"
                        className="w-full sm:w-72 px-3.5 py-2 rounded-xl border border-neutral-300 bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#F7D51D]"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-white rounded-3xl border border-neutral-200/70 p-6 shadow-card sticky top-24 space-y-4">
            <h2 className="text-lg font-extrabold text-[#111111]">Order Summary</h2>
            <div className="max-h-56 overflow-y-auto divide-y divide-neutral-100 pr-1">
              {cart.items.map((item) => (
                <div key={item.product_id} className="py-2 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-bold text-[#111111] truncate">{item.name}</p>
                    <p className="text-neutral-500">Qty: {item.quantity} · {item.unit}</p>
                  </div>
                  <span className="font-extrabold shrink-0">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (couponInput.trim()) applyCoupon(couponInput.trim());
                setCouponInput('');
              }}
              className="flex gap-2 pt-2 border-t border-neutral-100"
            >
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon code"
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-neutral-200 text-xs font-bold uppercase"
                />
              </div>
              <button
                type="submit"
                className="px-3.5 py-2 rounded-xl bg-[#111111] text-[#F7D51D] text-xs font-bold"
              >
                Apply
              </button>
            </form>

            <div className="space-y-2 text-sm border-t border-neutral-100 pt-3">
              <div className="flex justify-between text-neutral-600">
                <span>Subtotal</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              {cart.couponDiscount > 0 && (
                <div className="flex justify-between text-[#0C831F] font-semibold">
                  <span>Coupon ({cart.coupon?.code})</span>
                  <span>-{formatPrice(cart.couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-neutral-600">
                <span>Delivery Fee</span>
                <span className="font-bold text-[#0C831F]">
                  {cart.deliveryFee === 0 ? 'FREE' : formatPrice(cart.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>Handling Fee</span>
                <span>{formatPrice(cart.handlingFee)}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold text-[#111111] pt-2 border-t border-dashed border-neutral-200">
                <span>Total Payable</span>
                <span>{formatPrice(cart.totalAmount)}</span>
              </div>
            </div>

            <button
              disabled={placing || cart.items.length === 0}
              onClick={handlePlaceOrder}
              className="w-full h-12 rounded-2xl bg-[#0C831F] hover:bg-[#096918] disabled:bg-neutral-300 text-white font-extrabold text-sm shadow-md transition"
            >
              {placing ? 'Processing...' : `Place Order · ${formatPrice(cart.totalAmount)}`}
            </button>
          </div>
        </div>
      </div>

      {/* Razorpay Test Mode Modal */}
      {rzpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="bg-[#111111] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#F7D51D]">
                  Razorpay Test Mode
                </p>
                <h3 className="text-lg font-extrabold">QuickKart Checkout</h3>
              </div>
              <button onClick={() => setRzpModal(null)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-[#FFF9D6] rounded-2xl p-4 flex items-center justify-between">
                <span className="text-xs font-bold text-neutral-700">Order {rzpModal.order.order_number}</span>
                <span className="text-xl font-extrabold text-[#111111]">
                  {formatPrice(rzpModal.order.total_amount)}
                </span>
              </div>
              <p className="text-xs text-neutral-500">
                Gateway Ref: <code className="bg-neutral-100 px-1.5 py-0.5 rounded">{rzpModal.paymentData.razorpayOrder?.id}</code>
              </p>
              <button
                disabled={placing}
                onClick={completeRazorpayTestPayment}
                className="w-full py-3 rounded-2xl bg-[#0C831F] hover:bg-[#096918] text-white font-extrabold text-sm"
              >
                {placing ? 'Verifying...' : 'Simulate Successful Test Payment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
