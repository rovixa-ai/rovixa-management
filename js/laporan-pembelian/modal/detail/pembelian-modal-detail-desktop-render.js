const PembelianDetailModalDesktopRender = {

    render() {

        const modal =
            PembelianDetailModal;


        return `

            <div
                class="pembelian-detail-modal-overlay"
                data-action="close"
            ></div>


            <div
                class="pembelian-detail-modal-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="pembelianDetailModalTitle"
            >

                <div
                    class="pembelian-detail-modal-header"
                >

                    <div>

                        

                        <h3
                            id="pembelianDetailModalTitle"
                        >
                            Detail Pembelian
                        </h3>

                        <p>
                            ${modal.escape(
                                modal.data?.id || "-"
                            )}
                        </p>

                    </div>


                    <button
                        type="button"
                        class="pembelian-detail-modal-close"
                        data-action="close"
                        aria-label="Tutup"
                    >
                        ×
                    </button>

                </div>


                <div
                    class="pembelian-detail-modal-info"
                >

                    <div>

                        <span>
                            ID Pembelian
                        </span>

                        <strong>
                            ${modal.escape(
                                modal.data?.id || "-"
                            )}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Tanggal
                        </span>

                        <strong>
                            ${modal.date(
                                modal.data?.tanggal
                            )}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Supplier
                        </span>

                        <strong>
                            ${modal.escape(
                                modal.data?.supplier || "-"
                            )}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Invoice
                        </span>

                        <strong>
                            ${modal.escape(
                                modal.data?.invoice || "-"
                            )}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Status
                        </span>

                        <strong>
                            ${modal.escape(
                                modal.data?.status || "-"
                            )}
                        </strong>

                    </div>

                    <div class="pembelian-detail-modal-hutang-info">
                        <span>Ringkasan Hutang</span>
                        <strong>${modal.money(modal.data?.hutang || 0)}</strong>
                    </div>

                </div>


                <div
                    class="pembelian-detail-modal-section"
                >

                    <div
                        class="pembelian-detail-modal-section-header"
                    >

                        <div>

                            <div
                                class="pembelian-detail-modal-section-title"
                            >
                                Detail Barang
                            </div>

                            <div
                                class="pembelian-detail-modal-section-subtitle"
                            >
                                Daftar barang dalam transaksi
                            </div>

                        </div>


                        <div
                            class="pembelian-detail-modal-item-count"
                        >
                            ${modal.number(
                                modal.items.length
                            )}
                            Item
                        </div>

                    </div>


                    <div
                        class="pembelian-detail-modal-table-wrapper"
                    >

                        <table
                            class="pembelian-detail-modal-table"
                        >

                            <thead>

                                <tr>

                                    <th>No</th>
                                    <th>Kode</th>
                                    <th>Nama Barang</th>
                                    <th>Satuan</th>
                                    <th>Qty</th>
                                    <th>Konversi</th>
                                    <th>Harga</th>
                                    <th>Disc</th>
                                    <th>Total</th>

                                </tr>

                            </thead>


                            <tbody>

                                ${
                                    modal.items.length

                                        ?

                                        modal.items
                                            .map(
                                                (
                                                    item,
                                                    index
                                                ) => `

                                                    <tr>

                                                        <td>
                                                            ${
                                                                index + 1
                                                            }
                                                        </td>


                                                        <td>
                                                            ${modal.escape(
                                                                item.kode || "-"
                                                            )}
                                                        </td>


                                                        <td>

                                                            <span
                                                                class="
                                                                    pembelian-detail-modal-item-name
                                                                "
                                                            >
                                                                ${modal.escape(
                                                                    item.nama || "-"
                                                                )}
                                                            </span>

                                                        </td>


                                                        <td>
                                                            ${modal.escape(
                                                                item.satuan || "-"
                                                            )}
                                                        </td>


                                                        <td
                                                            class="
                                                                pembelian-detail-modal-number
                                                            "
                                                        >
                                                            ${modal.number(
                                                                item.qty
                                                            )}
                                                        </td>


                                                        <td
                                                            class="
                                                                pembelian-detail-modal-number
                                                            "
                                                        >
                                                            ${modal.number(
                                                                item.isi
                                                            )}
                                                        </td>


                                                        <td
                                                            class="
                                                                pembelian-detail-modal-money
                                                            "
                                                        >
                                                            ${modal.money(
                                                                item.harga
                                                            )}
                                                        </td>


                                                        <td
                                                            class="
                                                                pembelian-detail-modal-money
                                                            "
                                                        >
                                                            ${modal.money(
                                                                item.disc
                                                            )}
                                                        </td>


                                                        <td
                                                            class="
                                                                pembelian-detail-modal-money
                                                            "
                                                        >

                                                            <strong>
                                                                ${modal.money(
                                                                    item.total
                                                                )}
                                                            </strong>

                                                        </td>

                                                    </tr>

                                                `
                                            )
                                            .join("")

                                        :

                                        `

                                            <tr>

                                                <td
                                                    colspan="9"
                                                    class="
                                                        pembelian-detail-modal-empty
                                                    "
                                                >
                                                    Tidak ada detail barang.
                                                </td>

                                            </tr>

                                        `
                                }

                            </tbody>

                        </table>

                    </div>

                </div>


                <div
                    class="pembelian-detail-modal-total"
                >

                    <div>

                        <span>
                            Subtotal
                        </span>

                        <strong>
                            ${modal.money(
                                modal.data?.subtotal
                            )}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Discount
                        </span>

                        <strong>
                            ${modal.money(
                                modal.data?.disc ??
                                modal.data?.discount ??
                                0
                            )}
                        </strong>

                    </div>


                    <div class="pembelian-detail-modal-hutang-info">
                        <span>Hutang</span>
                        <strong>${modal.money(modal.data?.hutang || 0)}</strong>
                        ${Number(modal.data?.hutang || 0) > 0 ? `
                            <button
                                type="button"
                                class="pembelian-detail-modal-pay-debt"
                                data-action="open-debt-payment"
                            >Bayar Hutang</button>
                        ` : `
                            <span class="pembelian-detail-modal-debt-paid">Lunas</span>
                        `}
                    </div>

                    <div
                        class="
                            pembelian-detail-modal-total-main
                        "
                    >

                        <span>
                            Total Pembelian
                        </span>

                        <strong>
                            ${modal.money(
                                modal.data?.total
                            )}
                        </strong>

                    </div>

                </div>


                <div
                    class="
                        pembelian-detail-modal-section
                        pembelian-detail-modal-payment-section
                    "
                >

                    <div
                        class="pembelian-detail-modal-section-header"
                    >

                        <div>

                            <div
                                class="pembelian-detail-modal-section-title"
                            >
                                Pembayaran
                            </div>

                            <div
                                class="pembelian-detail-modal-section-subtitle"
                            >
                                Riwayat pembayaran transaksi
                            </div>

                        </div>


                        <div
                            class="pembelian-detail-modal-payment-count"
                        >
                            ${modal.number(
                                modal.payments.length
                            )}
                            Pembayaran
                        </div>

                    </div>


                    <div
                        class="pembelian-detail-modal-table-wrapper"
                    >

                        <table
                            class="pembelian-detail-modal-table"
                        >

                            <thead>

                                <tr>

                                    <th>No</th>
                                    <th>Metode</th>
                                    <th>Nominal</th>
                                    <th>Hutang</th>

                                </tr>

                            </thead>


                            <tbody>

                                ${
                                    modal.payments.length

                                        ?

                                        modal.payments
                                            .map(
                                                (
                                                    payment,
                                                    index
                                                ) => `

                                                    <tr>

                                                        <td>
                                                            ${
                                                                index + 1
                                                            }
                                                        </td>


                                                        <td>
                                                            ${modal.escape(
                                                                payment.metode || "-"
                                                            )}
                                                        </td>


                                                        <td
                                                            class="
                                                                pembelian-detail-modal-money
                                                            "
                                                        >
                                                            ${modal.money(
                                                                payment.nominal
                                                            )}
                                                        </td>


                                                        <td class="pembelian-detail-modal-hutang">
                                                            ${modal.money(payment.hutang || 0)}
                                                        </td>

                                                    </tr>

                                                `
                                            )
                                            .join("")

                                        :

                                        `

                                            <tr>

                                                <td
                                                    colspan="5"
                                                    class="
                                                        pembelian-detail-modal-empty
                                                    "
                                                >
                                                    Tidak ada pembayaran.
                                                </td>

                                            </tr>

                                        `
                                }

                            </tbody>

                        </table>

                    </div>

                </div>


                <div
                    class="pembelian-detail-modal-section pembelian-detail-modal-history-section"
                >

                    <div class="pembelian-detail-modal-section-header">
                        <div>
                            <div class="pembelian-detail-modal-section-title">
                                Riwayat Pembayaran Hutang
                            </div>
                            <div class="pembelian-detail-modal-section-subtitle">
                                Catatan setiap pembayaran hutang
                            </div>
                        </div>

                        <div class="pembelian-detail-modal-payment-count">
                            ${modal.number(modal.history.length)}
                            Riwayat
                        </div>
                    </div>

                    <div class="pembelian-detail-modal-table-wrapper">
                        <table class="pembelian-detail-modal-table">
                            <thead>
                                <tr>
                                    <th>No</th>
                                    <th>Tanggal</th>
                                    <th>Metode</th>
                                    <th>Nominal</th>
                                    <th>Catatan</th>
                                    <th>Petugas</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${modal.history.length
                                    ? modal.history.map((item, index) => `
                                        <tr>
                                            <td>${index + 1}</td>
                                            <td>${modal.date(item.tanggal || item.createdAt)}</td>
                                            <td>${modal.escape(item.metode || "-")}</td>
                                            <td class="pembelian-detail-modal-money">${modal.money(item.nominal)}</td>
                                            <td>${modal.escape(item.catatan || item.note || "-")}</td>
                                            <td>${modal.escape(item.userName || item.user || "-")}</td>
                                        </tr>
                                    `).join("")
                                    : `
                                        <tr>
                                            <td colspan="6" class="pembelian-detail-modal-empty">
                                                Belum ada pembayaran hutang.
                                            </td>
                                        </tr>
                                    `
                                }
                            </tbody>
                        </table>
                    </div>

                </div>


                <div
                    class="pembelian-detail-modal-footer"
                >

                    <div
                        class="pembelian-detail-modal-footer-total"
                    >

                        <span>
                            Total Pembelian
                        </span>

                        <strong>
                            ${modal.money(
                                modal.data?.total
                            )}
                        </strong>

                    </div>


                    <button
                        type="button"
                        class="pembelian-detail-modal-footer-button"
                        data-action="close"
                    >
                        Tutup
                    </button>

                </div>

            </div>

        `;

    }

};