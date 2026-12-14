<template>
  <div>
    <img src="/images/paper.svg" alt="papier millimétré" class="fixed -z-10 opacity-25 w-screen h-screen object-cover" />
    <Header />
    <!-- clip, not hidden: the sliding page must not flash a horizontal scrollbar, and sticky children keep working. -->
    <main class="pt-[90px] min-h-screen overflow-x-clip">
      <slot />
    </main>
    <Footer />
  </div>
</template>

