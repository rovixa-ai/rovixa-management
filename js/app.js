
// app.js

const App = {

    currentPage: null,


    async init() {

        Loading.show(
            "Menyiapkan database dan memuat data toko...",
            "Memuat Aplikasi"
        );

        try {

            // 1. Inisialisasi IndexedDB lokal
            await DB.init();

            // 2. Periksa kesiapan database lokal secara komprehensif
            Loading.update(
                "Memeriksa data lokal aplikasi...",
                "Memuat Aplikasi"
            );

            const isReady =
                await Download.isDatabaseReady();

            // 3. Jalankan bootstrap penuh HANYA jika database lokal belum siap atau belum lengkap
            if (!isReady) {

                if (!navigator.onLine) {

                    throw new Error(
                        "Data aplikasi belum tersedia di perangkat ini. Hubungkan perangkat ke internet untuk inisialisasi awal."
                    );

                }

                Loading.update(
                    "Mengunduh data pengguna...",
                    "Inisialisasi Awal"
                );

                try {

                    await DownloadUsers.download();

                }
                catch (error) {

                    console.warn(
                        "Download User gagal:",
                        error.message ||
                        error
                    );

                }

                Loading.update(
                    "Memuat konfigurasi toko...",
                    "Inisialisasi Awal"
                );

                await StoreConfig.load();

                Loading.update(
                    "Mengunduh dan menyiapkan data aplikasi pertama kali...",
                    "Inisialisasi Awal"
                );

                const result =
                    await Download.bootstrap();

                if (!result || !result.success) {

                    console.warn(
                        "Download gagal:",
                        result
                            ? result.message
                            : "Bootstrap tidak memberikan hasil."
                    );

                }

            } else {

                // Data lokal sudah lengkap: muat konfigurasi lokal secara instan tanpa blocking
                await StoreConfig.loadLocal();

            }

            // 4. Jalankan Incoming Sync terlebih dahulu.
            // Tunggu sampai proses server → lokal selesai sebelum
            // Outgoing Sync mulai membaca dan mengirim syncQueue.
            if (navigator.onLine) {

                try {

                    Loading.update(
                        "Memeriksa dan memperbarui database...",
                        "Sinkronisasi Data"
                    );

                    await IncomingSync.process();

                }
                catch (error) {

                    console.warn(
                        "Incoming Sync gagal:",
                        error.message ||
                        error
                    );

                }

            }

            // 5. Mulai Outgoing Sync setelah Incoming Sync selesai.
            // Sync.init() menjalankan process() otomatis di background.
            Sync.init();

            Loading.update(
                "Memeriksa sesi pengguna...",
                "Memuat Aplikasi"
            );

            const session =
                await Auth.validateSession();

            if (
                session.success &&
                session.loggedIn
            ) {

                this.renderAppShell();

                Loading.update(
                    "Membuka dashboard...",
                    "Memuat Aplikasi"
                );

                Router.go("dashboard");

            } else {

                await Login.init();

            }

        }
        catch (error) {

            console.error(
                "APP INIT ERROR:",
                error
            );

            if (typeof Dialog !== "undefined") {

                Dialog.error(
                    error.message ||
                    "Gagal memuat aplikasi."
                );

            }

        }
        finally {

            Loading.hide();

        }

    },


    // ======================================
    // RELOAD INITIAL DATA
    // DOWNLOAD ULANG SELURUH DATA SERVER
    // ======================================

    async reloadInitialData() {

        if (!navigator.onLine) {

            Dialog.error(
                "Hubungkan perangkat ke internet untuk mengunduh ulang data."
            );

            return;

        }

        const confirmed =
            await Dialog.confirm(
                "Seluruh data lokal akan diganti dengan data terbaru dari server. Lanjutkan?",
                {
                    title: "Unduh Ulang Data",
                    confirmText: "Ya, Unduh Ulang",
                    cancelText: "Batal",
                    variant: "warning"
                }
            );

        if (!confirmed) {
            return;
        }

        Loading.show(
            "Mengunduh ulang seluruh data aplikasi...",
            "Unduh Ulang Data"
        );

        try {

            // 1. Download User
            Loading.update(
                "Mengunduh data pengguna...",
                "Unduh Ulang Data"
            );

            await DownloadUsers.download();


            // 2. Download konfigurasi toko dan bootstrap data
            Loading.update(
                "Memuat konfigurasi toko...",
                "Unduh Ulang Data"
            );

            await StoreConfig.load();


            // 3. Download ulang seluruh database
            Loading.update(
                "Mengunduh dan mengganti seluruh data aplikasi...",
                "Unduh Ulang Data"
            );

            const result =
                await Download.bootstrap();

            if (!result || !result.success) {

                throw new Error(
                    result?.message ||
                    "Gagal mengunduh ulang data aplikasi."
                );

            }


            // 4. Periksa perubahan terbaru dari server
            Loading.update(
                "Memeriksa pembaruan data...",
                "Sinkronisasi Data"
            );

            await IncomingSync.process();


            Dialog.success(
                "Seluruh data aplikasi berhasil diunduh ulang."
            );

            // Perbarui halaman yang sedang dibuka
            if (this.currentPage) {

                this.loadPage(
                    this.currentPage
                );

            }

        }
        catch (error) {

            console.error(
                "RELOAD INITIAL DATA ERROR:",
                error
            );

            Dialog.error(
                error.message ||
                "Gagal mengunduh ulang data aplikasi."
            );

        }
        finally {

            Loading.hide();

        }

    },


    renderAppShell() {

        const app =
            document.getElementById("app");

        if (app) {

            app.classList.remove("login-mode");

            app.innerHTML = `

                <aside id="sidebar">
                    <div id="sidebar-content"></div>
                </aside>

                <main id="main">

                    <header id="desktop-header"></header>

                    <header id="mobile-header"></header>

                    <section id="page"></section>

                </main>

            `;

        }

        AppDesktopRender.renderSidebar();

        AppDesktopRender.renderHeader();

        AppMobileRender.renderHeader();

        AppMobileRender.renderMobileMenu();

    },


    async logout() {

        const confirmed = await Dialog.confirm(
            "Apakah Anda yakin ingin keluar dari aplikasi?",
            {
                title: "Konfirmasi Logout",
                confirmText: "Ya, Logout",
                cancelText: "Batal",
                variant: "danger"
            }
        );

        if (!confirmed) {
            return;
        }

        Auth.logout();

        const app =
            document.getElementById("app");

        if (app) {
            app.classList.add("login-mode");
        }

        await Login.init();

    },


    toggleMobileMenu() {

        const menu =
            document.getElementById(
                "mobile-menu"
            );

        if (!menu) return;

        menu.classList.toggle("open");

    },


    closeMobileMenu() {

        const menu =
            document.getElementById(
                "mobile-menu"
            );

        if (!menu) return;

        menu.classList.remove("open");

    },


    loadPage(page) {

        if (
            typeof Auth !== "undefined" &&
            !Auth.isLoggedIn()
        ) {

            Login.init();

            return;

        }

        const pages = {

            dashboard: {
                title: "Dashboard",
                subtitle: "Ringkasan toko"
            },

            barang: {
                title: "Barang",
                subtitle: "Management data barang"
            },

            satuan: {
                title: "Satuan & Harga",
                subtitle: "Management satuan dan harga"
            },

            "harga-pembelian": {
                title: "Harga Pembelian Barang",
                subtitle: "Management harga pembelian barang"
            },

            stok: {
                title: "Stok",
                subtitle: "Management stok"
            },

            penjualan: {
                title: "Penjualan",
                subtitle: "Riwayat penjualan"
            },

            penyesuaian: {
                title: "Penyesuaian Stok",
                subtitle: "Koreksi stok"
            },

            laporan: {
                title: "Laporan",
                subtitle: "Laporan toko"
            },

            expense: {
                title: "Expense",
                subtitle: "Catat pengeluaran"
            },

            config: {
                title: "Config Toko",
                subtitle: "Pengaturan informasi toko"
            }

        };


        const info =
            pages[page];

        if (!info) return;

        this.currentPage = page;


        /* ==================================
           UPDATE DESKTOP HEADER
        ================================== */

        const desktopTitle =
            document.getElementById(
                "desktop-header-title"
            );

        const desktopSubtitle =
            document.getElementById(
                "desktop-header-subtitle"
            );

        if (desktopTitle) {

            desktopTitle.textContent =
                info.title;

        }

        if (desktopSubtitle) {

            desktopSubtitle.textContent =
                info.subtitle;

        }


        /* ==================================
           UPDATE MOBILE HEADER
        ================================== */

        const mobileTitle =
            document.getElementById(
                "mobile-header-title"
            );

        const mobileSubtitle =
            document.getElementById(
                "mobile-header-subtitle"
            );

        if (mobileTitle) {

            mobileTitle.textContent =
                info.title;

        }

        if (mobileSubtitle) {

            mobileSubtitle.textContent =
                info.subtitle;

        }


        /* ==================================
           PAGE
        ================================== */

        if (page === "dashboard") {

            document.getElementById(
                "page"
            ).innerHTML =
                Dashboard.render();

            Dashboard.init();

        }

        else if (page === "barang") {

            document.getElementById(
                "page"
            ).innerHTML =
                Barang.render();

            Barang.init();

        }

        else if (page === "satuan") {

            document.getElementById(
                "page"
            ).innerHTML =
                Satuan.render();

            Satuan.init();

        }

        else if (page === "harga-pembelian") {

            document.getElementById(
                "page"
            ).innerHTML =
                HargaPembelian.render();

            HargaPembelian.init();

        }

        else if (page === "laporan") {

            document.getElementById(
                "page"
            ).innerHTML =
                Laporan.render();

            Laporan.init();

        }

        else if (page === "expense") {

            document.getElementById(
                "page"
            ).innerHTML =
                Expense.render();

            Expense.init();

        }

        else if (page === "config") {

            document.getElementById(
                "page"
            ).innerHTML =
                StoreConfig.page();

            StoreConfig.init();

        }

        else {

            document.getElementById(
                "page"
            ).innerHTML = `

                <h2>
                    ${info.title}
                </h2>

                <p>
                    Halaman ${info.title}
                    sedang dibuat.
                </p>

            `;

        }


        /* ==================================
           DESKTOP MENU ACTIVE
        ================================== */

        document
            .querySelectorAll(
                "[data-page]"
            )
            .forEach(button => {

                button.classList.toggle(
                    "active",
                    button.dataset.page === page
                );

            });


        /* ==================================
           MOBILE MENU ACTIVE
        ================================== */

        document
            .querySelectorAll(
                "[data-mobile-page]"
            )
            .forEach(button => {

                button.classList.toggle(
                    "active",
                    button.dataset.mobilePage === page
                );

            });

    }

};


document.addEventListener(
    "DOMContentLoaded",
    () => App.init()
);
