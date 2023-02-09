<template>
  <Modal
    v-model="visible"
    noCloseOnBackdrop
    title="编辑备注"
    size="md"
    @confirm=""
    @cancel="visible = false"
  >
    <b-row class="mb-20">
      <b-col>
        <b-form-group label="商家备注">
          <b-form-textarea
            id="textarea-default"
            placeholder="Textarea"
            rows="6"
          />
        </b-form-group>
      </b-col>
    </b-row>
  </Modal>
</template>

<script>

  export default {
    data() {
      return {
        visible: false
      }
    }
  }

</script>

<style lang="scss" scoped>

</style>
