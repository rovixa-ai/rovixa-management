const DB = {

    name:
        "RovixaManagementDB",

    version:
        15,


    instance:
        null,


    init() {

        return new Promise(
            (
                resolve,
                reject
            ) => {

                const request =
                    indexedDB.open(
                        this.name,
                        this.version
                    );


                request.onupgradeneeded =
                    event => {

                        const database =
                            event.target.result;


                        /*======================================
                        BARANG
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "barang"
                            )
                        ) {

                            database.createObjectStore(
                                "barang",
                                {
                                    keyPath:
                                        "kode"
                                }
                            );

                        }


                        /*======================================
                        SATUAN
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "satuan"
                            )
                        ) {

                            database.createObjectStore(
                                "satuan",
                                {
                                    keyPath:
                                        "id"
                                }
                            );

                        }


                        /*======================================
                        PEMBELIAN
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "pembelian"
                            )
                        ) {

                            database.createObjectStore(
                                "pembelian",
                                {
                                    keyPath:
                                        "id"
                                }
                            );

                        }


                        /*======================================
                        DETAIL PEMBELIAN
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "detailPembelian"
                            )
                        ) {

                            database.createObjectStore(
                                "detailPembelian",
                                {
                                    autoIncrement:
                                        true
                                }
                            );

                        }


                        /*======================================
                        PENJUALAN
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "penjualan"
                            )
                        ) {

                            database.createObjectStore(
                                "penjualan",
                                {
                                    keyPath:
                                        "id"
                                }
                            );

                        }


                        /*======================================
                        DETAIL PENJUALAN
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "detailPenjualan"
                            )
                        ) {

                            database.createObjectStore(
                                "detailPenjualan",
                                {
                                    autoIncrement:
                                        true
                                }
                            );

                        }


                        /*======================================
                        PEMBAYARAN PENJUALAN
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "pembayaranPenjualan"
                            )
                        ) {

                            database.createObjectStore(
                                "pembayaranPenjualan",
                                {
                                    autoIncrement:
                                        true
                                }
                            );

                        }


                        /*======================================
                        PEMBAYARAN PEMBELIAN
                        ======================================*/

                        if (
                            database.objectStoreNames.contains(
                                "pembayaranPembelian"
                            )
                        ) {

                            const paymentStore =
                                event.target.transaction.objectStore(
                                    "pembayaranPembelian"
                                );

                            if (
                                paymentStore.keyPath === "id"
                            ) {

                                const legacyPayments = [];

                                const paymentCursor =
                                    paymentStore.openCursor();

                                paymentCursor.onsuccess = () => {

                                    const cursor =
                                        paymentCursor.result;

                                    if (cursor) {

                                        legacyPayments.push(
                                            cursor.value
                                        );

                                        cursor.continue();

                                        return;

                                    }

                                    database.deleteObjectStore(
                                        "pembayaranPembelian"
                                    );

                                    const migratedStore =
                                        database.createObjectStore(
                                            "pembayaranPembelian",
                                            {
                                                keyPath: "localId"
                                            }
                                        );

                                    const duplicateCounts = new Map();

                                    legacyPayments.forEach(payment => {

                                        const purchaseId =
                                            String(payment.id || "").trim();

                                        const method =
                                            String(payment.metode || "TANPA_METODE").trim();

                                        const baseId =
                                            purchaseId + "::" + method;

                                        const count =
                                            duplicateCounts.get(baseId) || 0;

                                        duplicateCounts.set(
                                            baseId,
                                            count + 1
                                        );

                                        migratedStore.put({
                                            ...payment,
                                            localId:
                                                count === 0
                                                    ? baseId
                                                    : baseId + "::" + count
                                        });

                                    });

                                };

                            }

                        }

                        else {

                            database.createObjectStore(
                                "pembayaranPembelian",
                                {
                                    keyPath:
                                        "localId"
                                }
                            );

                        }


                        /*======================================
                        RIWAYAT PEMBAYARAN HUTANG
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "riwayatPembayaranHutang"
                            )
                        ) {

                            database.createObjectStore(
                                "riwayatPembayaranHutang",
                                {
                                    keyPath:
                                        "id"
                                }
                            );

                        }


                        /*======================================
                        STOK ADJUSTMENT
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "stokAdjustment"
                            )
                        ) {

                            database.createObjectStore(
                                "stokAdjustment",
                                {
                                    keyPath:
                                        "id"
                                }
                            );

                        }


                        /*======================================
                        EXPENSE
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "expense"
                            )
                        ) {

                            database.createObjectStore(
                                "expense",
                                {
                                    keyPath:
                                        "id"
                                }
                            );

                        }


                        /*======================================
                        SYNC QUEUE
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "syncQueue"
                            )
                        ) {

                            database.createObjectStore(
                                "syncQueue",
                                {
                                    keyPath:
                                        "id"
                                }
                            );

                        }


                        /*======================================
                        CONFIG
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "config"
                            )
                        ) {

                            database.createObjectStore(
                                "config",
                                {
                                    keyPath:
                                        "key"
                                }
                            );

                        }


                        /*======================================
                        USERS / KASIR
                        ======================================*/

                        if (
                            !database.objectStoreNames.contains(
                                "users"
                            )
                        ) {

                            database.createObjectStore(
                                "users",
                                {
                                    keyPath:
                                        "id"
                                }
                            );

                        }

                    };


                request.onsuccess =
                    event => {

                        this.instance =
                            event.target.result;


                        


                        resolve(
                            this.instance
                        );

                    };


                request.onerror =
                    event => {

                        console.error(
                            "IndexedDB Error:",
                            event.target.error
                        );


                        reject(
                            event.target.error
                        );

                    };

            }
        );

    },


    preparePaymentRecord(data, duplicateIndex = 0) {

        if (
            !data ||
            typeof data !== "object" ||
            Array.isArray(data)
        ) {

            return data;

        }

        const payment = {
            ...data
        };

        if (
            !payment.localId &&
            payment.id !== undefined &&
            payment.id !== null
        ) {

            const baseId =
                String(payment.id).trim() +
                "::" +
                String(payment.metode || "TANPA_METODE").trim();

            payment.localId =
                duplicateIndex > 0
                    ? baseId + "::" + duplicateIndex
                    : baseId;

        }

        return payment;

    },


    preparePaymentList(dataList) {

        const duplicateCounts = new Map();

        return dataList.map(data => {

            if (
                !data ||
                typeof data !== "object" ||
                Array.isArray(data)
            ) {

                return data;

            }

            const baseId =
                String(data.id || "").trim() +
                "::" +
                String(data.metode || "TANPA_METODE").trim();

            const count =
                duplicateCounts.get(baseId) || 0;

            duplicateCounts.set(
                baseId,
                count + 1
            );

            return this.preparePaymentRecord(
                data,
                count
            );

        });

    },


    getStore(
        storeName,
        mode = "readonly"
    ) {

        if (!this.instance) {

            throw new Error(
                "IndexedDB belum diinisialisasi."
            );

        }


        const transaction =
            this.instance.transaction(
                storeName,
                mode
            );


        return transaction.objectStore(
            storeName
        );

    },


    put(
        storeName,
        data
    ) {

        return new Promise(
            (
                resolve,
                reject
            ) => {

                const store =
                    this.getStore(
                        storeName,
                        "readwrite"
                    );


                const request =
                    store.put(
                        storeName === "pembayaranPembelian"
                            ? this.preparePaymentRecord(data)
                            : data
                    );


                request.onsuccess =
                    () => {

                        resolve(
                            request.result
                        );

                    };


                request.onerror =
                    () => {

                        reject(
                            request.error
                        );

                    };

            }
        );

    },


    add(
        storeName,
        data
    ) {

        return new Promise(
            (
                resolve,
                reject
            ) => {

                const store =
                    this.getStore(
                        storeName,
                        "readwrite"
                    );


                const request =
                    store.add(
                        storeName === "pembayaranPembelian"
                            ? this.preparePaymentRecord(data)
                            : data
                    );


                request.onsuccess =
                    () => {

                        resolve(
                            request.result
                        );

                    };


                request.onerror =
                    () => {

                        reject(
                            request.error
                        );

                    };

            }
        );

    },


    get(
        storeName,
        key
    ) {

        return new Promise(
            (
                resolve,
                reject
            ) => {

                const store =
                    this.getStore(
                        storeName
                    );


                const request =
                    store.get(
                        key
                    );


                request.onsuccess =
                    () => {

                        resolve(
                            request.result ||
                            null
                        );

                    };


                request.onerror =
                    () => {

                        reject(
                            request.error
                        );

                    };

            }
        );

    },


    getAll(
        storeName
    ) {

        return new Promise(
            (
                resolve,
                reject
            ) => {

                const store =
                    this.getStore(
                        storeName
                    );


                const request =
                    store.getAll();


                request.onsuccess =
                    () => {

                        resolve(
                            request.result ||
                            []
                        );

                    };


                request.onerror =
                    () => {

                        reject(
                            request.error
                        );

                    };

            }
        );

    },


    clear(
        storeName
    ) {

        return new Promise(
            (
                resolve,
                reject
            ) => {

                const store =
                    this.getStore(
                        storeName,
                        "readwrite"
                    );


                const request =
                    store.clear();


                request.onsuccess =
                    () => {

                        resolve();

                    };


                request.onerror =
                    () => {

                        reject(
                            request.error
                        );

                    };

            }
        );

    },


    delete(
        storeName,
        key
    ) {

        return new Promise(
            (
                resolve,
                reject
            ) => {

                const store =
                    this.getStore(
                        storeName,
                        "readwrite"
                    );


                const request =
                    store.delete(
                        key
                    );


                request.onsuccess =
                    () => {

                        resolve();

                    };


                request.onerror =
                    () => {

                        reject(
                            request.error
                        );

                    };

            }
        );

    },


    /* ======================================
   BULK PUT
   SATU TRANSAKSI UNTUK BANYAK DATA
====================================== */

bulkPut(
    storeName,
    dataList
) {

    return new Promise(
        (resolve, reject) => {

            if (!Array.isArray(dataList) || !dataList.length) {
                resolve([]);
                return;
            }

            const transaction =
                this.instance.transaction(
                    storeName,
                    "readwrite"
                );

            const store =
                transaction.objectStore(storeName);

            const results = [];

            transaction.oncomplete = () => {
                resolve(results);
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };

            transaction.onabort = () => {
                reject(
                    transaction.error ||
                    new Error("Bulk put dibatalkan.")
                );
            };

            const preparedData =
                storeName === "pembayaranPembelian"
                    ? this.preparePaymentList(dataList)
                    : dataList;

            for (const data of preparedData) {

                const request =
                    store.put(data);

                request.onsuccess = () => {
                    results.push(request.result);
                };

            }

        }
    );

},


/* ======================================
   BULK ADD
   SATU TRANSAKSI UNTUK BANYAK DATA
====================================== */

bulkAdd(
    storeName,
    dataList
) {

    return new Promise(
        (resolve, reject) => {

            if (!Array.isArray(dataList) || !dataList.length) {
                resolve([]);
                return;
            }

            const transaction =
                this.instance.transaction(
                    storeName,
                    "readwrite"
                );

            const store =
                transaction.objectStore(storeName);

            const results = [];

            transaction.oncomplete = () => {
                resolve(results);
            };

            transaction.onerror = () => {
                reject(transaction.error);
            };

            transaction.onabort = () => {
                reject(
                    transaction.error ||
                    new Error("Bulk add dibatalkan.")
                );
            };

            const preparedData =
                storeName === "pembayaranPembelian"
                    ? this.preparePaymentList(dataList)
                    : dataList;

            for (const data of preparedData) {

                const request =
                    store.add(data);

                request.onsuccess = () => {
                    results.push(request.result);
                };

            }

        }
    );

},


    async replaceAll(
        storeName,
        dataList
    ) {

        await this.clear(
            storeName
        );


        if (
            storeName === "pembayaranPembelian"
        ) {

            await this.bulkPut(
                storeName,
                dataList
            );

            return;

        }

        for (
            const data of dataList
        ) {

            await this.put(
                storeName,
                data
            );

        }

    }


};