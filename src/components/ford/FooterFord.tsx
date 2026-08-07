import Image from "next/image";

export function FooterFord() {
  return (
    <footer className="mt-auto border-t bg-muted/30 py-6">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-4 text-center sm:px-6 lg:px-8">
        <Image
          src="/images/logo_cleacode_no_background.svg"
          alt="Cleacode"
          width={120}
          height={26}
          className="opacity-70"
        />
        <p className="text-xs text-muted-foreground">
          Espace professionnel FORD · Une question sur votre compte ou une
          commande ? Contactez-nous au 01 47 00 30 18.
        </p>
      </div>
    </footer>
  );
}
