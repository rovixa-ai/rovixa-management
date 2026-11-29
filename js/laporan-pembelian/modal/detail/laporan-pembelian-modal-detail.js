const PembelianDetailModal = {

data: null,
items: [],
payments: [],
history: [],
processingPayment: false,
pendingPaymentRequestId: null,


/* ======================================
   OPEN
====================================== */

async open(
    id,
    transactions = []
) {

    this.close();


    const transactionList =
        Array.isArray(
            transactions
        )
            ? transactions
            : [];


    const row =
        transactionList.find(
            item =>
                String(
                    item.id
                ) ===
                String(
                    id
                )
        );


    if (!row) {

        console.error(
            "Data pembelian tidak ditemukan:",
            id
        );

        return;

    }


    this.data =
        row;


    this.items = [];


    /* ======================================
       LOAD DETAIL BARANG
    ====================================== */

    try {

        const detailPembelian =
            await DB.getAll(
                "detailPembelian"
            );


        this.items =
            detailPembelian

                .filter(
                    item =>
                        String(
                            item.id || ""
                        ).trim() ===
                        String(
                            id || ""
                        ).trim()
                )

                .map(
                    item => ({

                        barcode:
                            String(
                                item.barcode || ""
                            ),

                        kode:
                            String(
                                item.kode || ""
                            ),

                        nama:
                            String(
                                item.namaBarang ||
                                item.nama ||
                                ""
                            ),

                        satuan:
                            String(
                                item.satuan || ""
                            ),

                        qty:
                            Number(
                                item.qty
                            ) || 0,

                        isi:
                            Number(
                                item.isi
                            ) || 0,

                        harga:
                            Number(
                                item.harga
                            ) || 0,

                        disc:
                            Number(
                                item.disc
                            ) || 0,

                        total:
                            Number(
                                item.total
                            ) || 0

                    })
                );


    }
    catch (error) {

        console.error(
            "Gagal membaca detail pembelian:",
            error
        );


        this.items =
            Array.isArray(
                row.items
            )
                ? row.items
                : [];

    }


    this.payments =
        Array.isArray(
            row.payments
        )
            ? row.payments
            : [];


    this.history = [];

    try {

        const historyRows =
            await DB.getAll(
                "riwayatPembayaranHutang"
            );

        this.history =
            (historyRows || [])
                .filter(item =>
                    String(
                        item.pembelianId ||
                        item.purchaseId ||
                        item.idPembelian ||
                        ""
                    ).trim() === String(id).trim()
                );

    }
    catch (error) {

        this.history = [];

    }


    this.render();

},


/* ======================================
   RENDER
====================================== */

render() {

    const modal =
        document.createElement(
            "div"
        );


    modal.id =
        "pembelian-detail-modal";


    modal.className =
        "pembelian-detail-modal";


    modal.innerHTML =
        PembelianDetailModalRender.render();


    document.body.appendChild(
        modal
    );


    this.bindEvents(
        modal
    );


    this.bindEscape();

},


/* ======================================
   EVENTS
====================================== */

bindEvents(
    modal
) {

    if (!modal) {
        return;
    }


    modal.addEventListener(
        "click",
        event => {

            const closeButton =
                event.target.closest(
                    '[data-action="close"]'
                );


            const paymentButton =
                event.target.closest(
                    '[data-action="open-debt-payment"]'
                );

            if (paymentButton) {

                event.preventDefault();
                event.stopPropagation();

                this.openPaymentForm();

                return;

            }


            const cancelPaymentButton =
                event.target.closest(
                    '[data-action="cancel-debt-payment"]'
                );

            if (cancelPaymentButton) {

                event.preventDefault();
                event.stopPropagation();

                this.closePaymentForm();

                return;

            }


            if (!closeButton) {
                return;
            }


            event.preventDefault();

            event.stopPropagation();


            this.close();

        }
    );


    modal.addEventListener(
        "submit",
        event => {

            if (
                event.target.id !==
                "pembelian-debt-payment-form"
            ) {
                return;
            }

            event.preventDefault();

            this.submitDebtPayment(modal);

        }
    );

},


/* ======================================
   DEBT PAYMENT FORM
====================================== */

openPaymentForm() {

    const debt =
        Number(this.data?.hutang) || 0;

    if (debt <= 0) {

        Dialog.error(
            "Transaksi ini tidak memiliki sisa hutang."
        );

        return;

    }

    this.closePaymentForm();

    const overlay =
        document.createElement("div");

    overlay.id =
        "pembelian-debt-payment-overlay";

    overlay.className =
        "pembelian-debt-payment-overlay";

    const todayDate =
        new Date();

    const today =
        todayDate.getFullYear() +
        "-" +
        String(todayDate.getMonth() + 1).padStart(2, "0") +
        "-" +
        String(todayDate.getDate()).padStart(2, "0");

    overlay.innerHTML = `

        <div class="pembelian-debt-payment-dialog" role="dialog" aria-modal="true">

            <div class="pembelian-debt-payment-header">
                <div>
                    <h3>Bayar Hutang Pembelian</h3>
                    <p>${this.escape(this.data?.id || "-")}</p>
                </div>

                <button
                    type="button"
                    class="pembelian-debt-payment-close"
                    data-action="cancel-debt-payment"
                    aria-label="Tutup"
                >×</button>
            </div>

            <form id="pembelian-debt-payment-form">

                <div class="pembelian-debt-payment-balance">
                    <span>Sisa Hutang</span>
                    <strong>${this.money(debt)}</strong>
                </div>

                <div class="pembelian-debt-payment-field">
                    <label for="pembelianDebtAmount">Nominal Pembayaran</label>
                    <input
                        type="number"
                        id="pembelianDebtAmount"
                        name="nominal"
                        min="1"
                        max="${debt}"
                        step="1"
                        inputmode="numeric"
                        required
                    >
                </div>

                <div class="pembelian-debt-payment-field">
                    <label for="pembelianDebtMethod">Metode Pembayaran</label>
                    <input
                        type="text"
                        id="pembelianDebtMethod"
                        name="metode"
                        list="pembelianDebtMethods"
                        placeholder="Cash / Transfer / QRIS"
                        maxlength="40"
                        required
                    >
                    <datalist id="pembelianDebtMethods">
                        <option value="Cash"></option>
                        <option value="Transfer"></option>
                        <option value="QRIS"></option>
                        <option value="Kartu"></option>
                    </datalist>
                </div>

                <div class="pembelian-debt-payment-field">
                    <label for="pembelianDebtDate">Tanggal Pembayaran</label>
                    <input
                        type="date"
                        id="pembelianDebtDate"
                        name="tanggal"
                        value="${today}"
                        required
                    >
                </div>

                <div class="pembelian-debt-payment-field">
                    <label for="pembelianDebtNote">Catatan (Opsional)</label>
                    <textarea
                        id="pembelianDebtNote"
                        name="catatan"
                        rows="2"
                        maxlength="500"
                        placeholder="Catatan pembayaran"
                    ></textarea>
                </div>

                <div class="pembelian-debt-payment-actions">
                    <button
                        type="button"
                        class="pembelian-debt-payment-cancel"
                        data-action="cancel-debt-payment"
                    >Batal</button>

                    <button
                        type="submit"
                        class="pembelian-debt-payment-submit"
                    >Simpan Pembayaran</button>
                </div>

            </form>

        </div>

    `;

    overlay.addEventListener("click", event => {

        const cancelButton =
            event.target.closest(
                '[data-action="cancel-debt-payment"]'
            );

        if (cancelButton || event.target === overlay) {
            event.preventDefault();
            event.stopPropagation();
            this.closePaymentForm();
        }

    });

    overlay.addEventListener("submit", event => {

        if (
            event.target.id !==
            "pembelian-debt-payment-form"
        ) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        this.submitDebtPayment(
            document.getElementById("pembelian-detail-modal")
        );

    });

    document.body.appendChild(overlay);

    const amountInput =
        overlay.querySelector("#pembelianDebtAmount");

    if (amountInput) {
        amountInput.focus();
    }

},


closePaymentForm(resetRequest = true) {

    if (resetRequest) {
        this.pendingPaymentRequestId = null;
    }

    const overlay =
        document.getElementById(
            "pembelian-debt-payment-overlay"
        );

    if (overlay) {
        overlay.remove();
    }

},


async submitDebtPayment(modal) {

    if (this.processingPayment) {
        return;
    }

    const form =
        document.getElementById(
            "pembelian-debt-payment-form"
        );

    if (!form) {
        return;
    }

    const amount =
        Number(form.elements.nominal.value);

    const method =
        String(form.elements.metode.value || "").trim();

    const date =
        String(form.elements.tanggal.value || "").trim();

    const note =
        String(form.elements.catatan.value || "").trim();

    const outstanding =
        Number(this.data?.hutang) || 0;

    if (
        !Number.isFinite(amount) ||
        amount <= 0 ||
        amount > outstanding
    ) {

        Dialog.error(
            "Nominal pembayaran harus lebih dari 0 dan tidak boleh melebihi sisa hutang."
        );

        return;

    }

    if (!method || !date) {

        Dialog.error(
            "Metode dan tanggal pembayaran wajib diisi."
        );

        return;

    }

    const database =
        PembelianDatabaseConfig.getActiveDatabase();

    if (
        !database.pembelian ||
        !database.detailPembelian ||
        !database.pembayaran
    ) {

        Dialog.error(
            "Konfigurasi database Pembelian belum lengkap."
        );

        return;

    }

    const user =
        typeof Auth !== "undefined" &&
        typeof Auth.getCurrentUser === "function"
            ? Auth.getCurrentUser()
            : null;

    if (!user || !user.id) {

        Dialog.error(
            "Sesi pengguna tidak valid. Silakan login kembali."
        );

        return;

    }

    const submitButton =
        form.querySelector('[type="submit"]');

    this.processingPayment = true;

    if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Menyimpan...";
    }

    try {

        this.pendingPaymentRequestId =
            this.pendingPaymentRequestId ||
            (
                "HUTANG-" +
                Date.now() +
                "-" +
                Math.random().toString(36).slice(2, 10)
            );

        const response =
            await API.payPembelianDebt({

                database: {
                    year: database.year,
                    pembelianId: database.pembelian,
                    detailPembelianId: database.detailPembelian,
                    pembayaranId: database.pembayaran
                },

                purchaseId:
                    String(this.data.id),

                requestId:
                    this.pendingPaymentRequestId,

                nominal:
                    amount,

                metode:
                    method,

                tanggal:
                    date,

                catatan:
                    note,

                userId:
                    user.id,

                userName:
                    user.nama || user.username || ""

            });

        if (
            !response ||
            response.success !== true
        ) {

            throw new Error(
                response?.message ||
                "Pembayaran hutang gagal disimpan."
            );

        }

        this.closePaymentForm(false);
        this.pendingPaymentRequestId = null;

        const serverRemainingDebt =
            Number(response.sisaHutang);

        if (
            Number.isFinite(serverRemainingDebt) &&
            serverRemainingDebt >= 0
        ) {
            this.data.hutang = serverRemainingDebt;
        }

        let refreshed = false;

        try {

            /*
             * Gunakan Incoming Sync karena backend mengirim
             * RiwayatPembayaranHutang melalui syncChanges.
             * Tidak bergantung pada downloadPembelian yang
             * belum tentu menyertakan data riwayat.
             */

            await IncomingSync.process();

            const [
                localPayments,
                localHistory
            ] = await Promise.all([

                DB.getAll("pembayaranPembelian"),

                DB.getAll("riwayatPembayaranHutang")

            ]);

            this.payments =
                (localPayments || []).filter(payment =>
                    String(payment.id || "").trim() ===
                    String(this.data.id || "").trim()
                );

            this.history =
                (localHistory || []).filter(item =>
                    String(
                        item.pembelianId ||
                        item.purchaseId ||
                        item.idPembelian ||
                        ""
                    ).trim() ===
                    String(this.data.id || "").trim()
                );

            this.data.payments =
                this.payments;

            const localDebt =
                this.payments.reduce(
                    (total, payment) =>
                        total + (
                            Number(
                                payment.terhutang ??
                                payment.hutang ??
                                0
                            ) || 0
                        ),
                    0
                );

            const historySynced =
                this.history.some(item =>
                    String(item.id || "") ===
                    String(response.historyId || "")
                );

            const debtSynced =
                Number.isFinite(serverRemainingDebt) &&
                Math.abs(localDebt - serverRemainingDebt) < 0.01;

            refreshed =
                historySynced &&
                debtSynced;

            if (debtSynced) {
                this.data.hutang = localDebt;
            }

        }
        catch (refreshError) {

            console.warn(
                "Pembayaran tersimpan, tetapi sinkronisasi lokal belum selesai:",
                refreshError
            );

        }

        if (modal && modal.isConnected) {
            modal.innerHTML =
                PembelianDetailModalRender.render();
        }

        if (refreshed) {

            if (
                typeof LaporanPembelian !== "undefined" &&
                typeof LaporanPembelian.filter === "function"
            ) {
                try {
                    await LaporanPembelian.filter();
                }
                catch (reportError) {
                    console.warn(
                        "Laporan belum berhasil diperbarui setelah pembayaran:",
                        reportError
                    );
                }
            }

            Dialog.success(
                "Pembayaran hutang berhasil disimpan dan disinkronkan."
            );

        }
        else {

            Dialog.error(
                "Pembayaran sudah tersimpan di server. Sinkronisasi data lokal belum selesai. Jangan kirim pembayaran yang sama lagi."
            );

        }

    }
    catch (error) {

        Dialog.error(
            error.message ||
            "Pembayaran hutang gagal disimpan."
        );

    }
    finally {

        this.processingPayment = false;

        const currentForm =
            document.getElementById(
                "pembelian-debt-payment-form"
            );

        const currentButton =
            currentForm?.querySelector(
                '[type="submit"]'
            );

        if (currentButton) {
            currentButton.disabled = false;
            currentButton.textContent = "Simpan Pembayaran";
        }

    }

},


/* ======================================
   ESCAPE
====================================== */

bindEscape() {

    this.unbindEscape();


    this.escapeHandler =
        event => {

            if (
                event.key !==
                "Escape"
            ) {

                return;

            }


            this.close();

        };


    document.addEventListener(
        "keydown",
        this.escapeHandler
    );

},


unbindEscape() {

    if (
        this.escapeHandler
    ) {

        document.removeEventListener(
            "keydown",
            this.escapeHandler
        );


        this.escapeHandler =
            null;

    }

},


/* ======================================
   CLOSE
====================================== */

close() {

    const modal =
        document.getElementById(
            "pembelian-detail-modal"
        );


    if (modal) {

        modal.remove();

    }


    this.unbindEscape();


    this.data =
        null;


    this.items =
        [];


    this.payments =
        [];

    this.history =
        [];

    this.processingPayment =
        false;

    this.pendingPaymentRequestId =
        null;

    this.closePaymentForm();

},


/* ======================================
   NUMBER
====================================== */

number(
    value
) {

    return (
        Number(
            value
        ) || 0
    ).toLocaleString(
        "id-ID"
    );

},


/* ======================================
   MONEY
====================================== */

money(
    value
) {

    return (
        "Rp " +
        (
            Number(
                value
            ) || 0
        ).toLocaleString(
            "id-ID"
        )
    );

},


/* ======================================
   DATE
====================================== */

date(
    value
) {

    if (!value) {
        return "-";
    }


    const text =
        String(
            value
        );


    if (
        /^\d{4}-\d{2}-\d{2}$/.test(
            text
        )
    ) {

        const parts =
            text.split(
                "-"
            );


        return (
            parts[2] +
            "-" +
            parts[1] +
            "-" +
            parts[0]
        );

    }


    const date =
        new Date(
            value
        );


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return this.escape(
            text
        );

    }


    return date.toLocaleDateString(
        "id-ID",
        {

            day:
                "2-digit",

            month:
                "2-digit",

            year:
                "numeric"

        }
    );

},


/* ======================================
   ESCAPE
====================================== */

escape(
    value
) {

    return String(
        value ?? ""
    )

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


};