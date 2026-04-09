<div class="container mt-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
        <h2>Data Unit Layanan</h2>
        <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#modalTambah">Tambah Data Baru</button>
    </div>

    <div class="card shadow-sm">
        <div class="card-body">
            <div class="table-responsive">
                <table class="table table-bordered table-striped table-hover" id="table-unit" style="background: white">
                    <thead class="table-secondary">
                        <tr>
                            <th width="5%">No</th>
                            <th width="30%">Unit Layanan</th>
                            <th>Deskripsi</th>
                            <th width="20%" class="text-center">Aksi</th>
                        </tr>
                    </thead>
                    <tbody id="data-unit">
                        <tr>
                            <td colspan="4" class="text-center">Memuat data...</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal Tambah Data -->
<div class="modal fade" id="modalTambah" tabindex="-1" aria-labelledby="modalTambahLabel" aria-hidden="true" style="color: black; text-align: left;">
  <div class="modal-dialog">
    <div class="modal-content">
      <form id="form-tambah">
          <div class="modal-header bg-primary text-white">
            <h5 class="modal-title" id="modalTambahLabel">Tambah Unit Layanan</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
                <label for="unit_layanan" class="form-label">Nama Unit Layanan</label>
                <input type="text" class="form-control" id="unit_layanan" name="data[unit_layanan]" required>
            </div>
            <div class="mb-3">
                <label for="deskripsi" class="form-label">Deskripsi</label>
                <textarea class="form-control" id="deskripsi" name="data[deskripsi]" rows="3" required></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
            <button type="submit" class="btn btn-primary" id="btnSimpan">Simpan Data</button>
    </div>
  </div>
</div>

<!-- Modal Edit Data -->
<div class="modal fade" id="modalEdit" tabindex="-1" aria-labelledby="modalEditLabel" aria-hidden="true" style="color: black; text-align: left;">
  <div class="modal-dialog">
    <div class="modal-content">
      <form id="form-edit">
          <!-- Hidden input for ID -->
          <input type="hidden" id="edit_id" name="data[id_unit_layanan]">
          <div class="modal-header bg-warning text-dark">
            <h5 class="modal-title" id="modalEditLabel">Edit Unit Layanan</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="mb-3">
                <label for="edit_unit_layanan" class="form-label">Nama Unit Layanan</label>
                <input type="text" class="form-control" id="edit_unit_layanan" name="data[unit_layanan]" required>
            </div>
            <div class="mb-3">
                <label for="edit_deskripsi" class="form-label">Deskripsi</label>
                <textarea class="form-control" id="edit_deskripsi" name="data[deskripsi]" rows="3" required></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Tutup</button>
            <button type="submit" class="btn btn-warning" id="btnUpdate">Update Data</button>
          </div>
      </form>
    </div>
  </div>
</div>

